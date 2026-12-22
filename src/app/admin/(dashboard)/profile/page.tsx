import { requireAdmin } from "@/lib/security";
import { Profile } from "@/components/profile";
export default async function ProfilePage() {
  const admin = await requireAdmin();
  return (
    <>
      <div className="admin-heading">
        <div>
          <h1>Your profile</h1>
          <p>Manage your account and password.</p>
        </div>
      </div>
      <Profile name={admin.name} email={admin.email} />
    </>
  );
}
