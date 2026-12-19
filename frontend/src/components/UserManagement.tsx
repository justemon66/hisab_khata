"use client";

import { useEffect, useState } from "react";
import { getErrorMessage } from "@/lib/api";
import type { User } from "@/lib/auth";
import { createUser, deleteUser, listUsers, updateUser, type UserPayload } from "@/lib/users";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type FormState = {
  name: string;
  username: string;
  phone: string;
  email: string;
  role: "super_admin" | "user";
  password: string;
};

const emptyForm: FormState = {
  name: "",
  username: "",
  phone: "",
  email: "",
  role: "user",
  password: "",
};

function toPayload(form: FormState): UserPayload {
  return {
    name: form.name.trim(),
    username: form.username.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    role: form.role,
    password: form.password,
  };
}

export function UserManagement({ currentUser }: { currentUser: User }) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await listUsers();
        if (active) setUsers(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err, "ব্যবহারকারীদের তালিকা লোড করা যায়নি।"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function startEdit(user: User) {
    setEditingId(user.id);
    setNotice(null);
    setError(null);
    setForm({
      name: user.name || "",
      username: user.username || "",
      phone: user.phone || "",
      email: user.email || "",
      role: (user.role === "super_admin" ? "super_admin" : "user"),
      password: "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = toPayload(form);
      if (editingId) {
        const updated = await updateUser(editingId, payload);
        setUsers((prev) => prev.map((u) => (u.id === editingId ? updated : u)));
        setNotice("ব্যবহারকারীর তথ্য আপডেট হয়েছে।");
      } else {
        const created = await createUser(payload);
        setUsers((prev) => [created, ...prev]);
        setNotice("নতুন ব্যবহারকারী তৈরি হয়েছে।");
      }
      resetForm();
    } catch (err) {
      setError(getErrorMessage(err, "ব্যবহারকারী সংরক্ষণ করা যায়নি।"));
    } finally {
      setSaving(false);
    }
  }

  function askDelete(user: User) {
    setDeleteTarget(user);
    setDeleteError(null);
    setNotice(null);
  }

  function closeDelete() {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError(null);
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteUser(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      setNotice(`${deleteTarget.name} কে সফলভাবে মুছে ফেলা হয়েছে।`);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(getErrorMessage(err, "ব্যবহারকারী মুছে ফেলা যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <section className="card-surface p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#8fd8ad]">{editingId ? "ব্যবহারকারী সম্পাদনা" : "নতুন ব্যবহারকারী"}</p>
            <h2 className="mt-2 text-xl font-bold text-[#f0f2f5]">{editingId ? "অ্যাকাউন্ট আপডেট করুন" : "অ্যাকাউন্ট তৈরি করুন"}</h2>
            <p className="mt-2 text-sm leading-6 text-[#9aa1b1]">
              {editingId ? "তথ্য পরিবর্তন করুন বা নতুন পাসওয়ার্ড দিন।" : "নতুন ব্যবহারকারী যোগ করুন এবং ভূমিকা নির্ধারণ করুন।"}
            </p>
          </div>
          {editingId ? (
            <button type="button" className="btn-secondary" onClick={resetForm} disabled={saving}>বাতিল</button>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="name">পুরো নাম</label>
            <input id="name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required disabled={saving} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="username">ইউজারনেম</label>
              <input id="username" className="input-field" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} disabled={saving} placeholder="ঐচ্ছিক" />
            </div>
            <div>
              <label className="label" htmlFor="phone">ফোন</label>
              <input id="phone" className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} disabled={saving} placeholder="ঐচ্ছিক" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="email">ইমেইল</label>
            <input id="email" type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required disabled={saving} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="role">ভূমিকা</label>
              <select id="role" className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as FormState["role"] })} disabled={saving}>
                <option value="user">ব্যবহারকারী</option>
                <option value="super_admin">সুপার অ্যাডমিন</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="password">{editingId ? "নতুন পাসওয়ার্ড" : "পাসওয়ার্ড"}</label>
              <input id="password" type="password" className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editingId} minLength={8} disabled={saving} placeholder={editingId ? "অপরিবর্তিত রাখতে খালি রাখুন" : "কমপক্ষে ৮ অক্ষর"} />
            </div>
          </div>

          {error ? <p className="field-error" role="alert">{error}</p> : null}
          {notice ? <p className="field-success" role="status">{notice}</p> : null}

          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? "সংরক্ষণ হচ্ছে..." : editingId ? "আপডেট করুন" : "ব্যবহারকারী তৈরি করুন"}
          </button>
        </form>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-[#2d2f33] px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-[#f0f2f5]">ব্যবহারকারী তালিকা</h2>
            <p className="mt-1 text-sm text-[#9aa1b1]">কে কে হিসাব খাতা ব্যবহার করতে পারবে তা পরিচালনা করুন।</p>
          </div>
          <span className="rounded-full bg-[#1f2126] px-3 py-1 text-xs font-semibold text-[#9aa1b1]">{users.length} জন</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#25272c] text-[#9aa1b1]">
              <tr>
                <th className="px-5 py-3 font-semibold sm:px-6">নাম</th>
                <th className="px-5 py-3 font-semibold sm:px-6">লগইন তথ্য</th>
                <th className="px-5 py-3 font-semibold sm:px-6">ভূমিকা</th>
                <th className="px-5 py-3 font-semibold sm:px-6">কর্ম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2d2f33]">
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-[#9aa1b1] sm:px-6">ব্যবহারকারী লোড হচ্ছে...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-[#9aa1b1] sm:px-6">কোনো ব্যবহারকারী পাওয়া যায়নি।</td></tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="align-top">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-semibold text-[#f0f2f5]">{user.name}</p>
                      <p className="mt-1 text-xs text-[#8f97a5]">{user.email}</p>
                    </td>
                    <td className="px-5 py-4 text-[#cfd5df] sm:px-6">
                      <p>{user.username || <span className="text-[#7a808b]">ইউজারনেম নেই</span>}</p>
                      <p className="mt-1 text-xs text-[#8f97a5]">{user.phone || "ফোন নেই"}</p>
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <span className={["inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", user.role === "super_admin" ? "bg-[rgba(0,178,75,0.14)] text-[#7de3a7]" : "bg-[#25272c] text-[#cfd5df]"].join(" ")}>
                        {user.role === "super_admin" ? "সুপার অ্যাডমিন" : "ব্যবহারকারী"}
                      </span>
                      {currentUser.id === user.id ? <p className="mt-2 text-xs text-[#8f97a5]">আপনি</p> : null}
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="btn-secondary" onClick={() => startEdit(user)}>সম্পাদনা</button>
                        <button type="button" className="btn-secondary" onClick={() => askDelete(user)} disabled={currentUser.id === user.id}>
                          মুছুন
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="এই ব্যবহারকারীকে মুছবেন?"
        message={`${deleteTarget?.name ?? "এই ব্যবহারকারী"} আর হিসাব খাতা ব্যবহার করতে পারবেন না।` }
        detail="এই কাজটি ফেরানো যাবে না। এই অ্যাকাউন্টের সাথে থাকা তথ্য অ্যাক্সেস করা যাবে না।"
        confirmLabel="মুছে ফেলুন"
        cancelLabel="না, রাখুন"
        tone="danger"
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDelete}
      />
    </div>
  );
}
