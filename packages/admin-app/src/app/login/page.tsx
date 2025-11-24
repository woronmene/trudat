import { redirect } from 'next/navigation';

export default function LoginRedirectPage() {
  // Route compatibility: NextAuth points to /login, but our login is at /
  redirect('/');
}


