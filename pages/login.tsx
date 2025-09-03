import Head from 'next/head';
import LoginForm from '../components/LoginForm';

export default function Login() {
  return (
    <>
      <Head>
        <title>blubeez - Login</title>
        <meta name="description" content="Login to blubeez" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.png" />
      </Head>
      <LoginForm />
    </>
  );
}