import CustomerLogin from '@/components/CustomerLogin';
import HomePage from '../page';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <>
      <HomePage />
      <CustomerLogin destination={next === '/checkout' || next === '/track' ? next : '/'} />
    </>
  );
}
