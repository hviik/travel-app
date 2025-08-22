import Head from 'next/head';
import LandingPage from '../components/LandingPage';

export default function Home() {
  return (
    <>
      <Head>
        <title>Usha Travel - AI-Powered Travel Planning</title>
        <meta name="description" content="Plan your perfect trip just by chatting. AI-powered travel planning with personalized itineraries." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <LandingPage />
    </>
  );
}