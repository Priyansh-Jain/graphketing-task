import { PageHeader } from '@/components/ui/PageHeader';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { ProfileAddressForm } from '../components/ProfileAddressForm';
import { ProfileDetailsForm } from '../components/ProfileDetailsForm';

function Card({ title, description, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function ProfilePage() {
  usePageTitle('Your profile');

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Your profile" />

      <div className="space-y-6">
        <Card title="Personal details" description="The name shown on your account and reviews.">
          <ProfileDetailsForm />
        </Card>
        <Card title="Address" description="Used to pre-fill the shipping address at checkout.">
          <ProfileAddressForm />
        </Card>
        <Card
          title="Password"
          description="Changing your password signs you out on your other devices."
        >
          <ChangePasswordForm />
        </Card>
      </div>
    </div>
  );
}
