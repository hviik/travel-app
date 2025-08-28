import Head from 'next/head';
import LoginForm from '../components/LoginForm';

export default function Login() {
  return (
    <>
      <Head>
        <title>Tia AI - Login</title>
        <meta name="description" content="Login to Tia AI" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <LoginForm />
    </>
  );
}