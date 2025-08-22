import Head from 'next/head';
import ChatInterface from '../components/ChatInterface';

export default function Chat() {
  return (
    <>
      <Head>
        <title>Chat - Usha Travel</title>
        <meta name="description" content="Plan your perfect trip with AI assistance" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div style={{ 
        minHeight: '100vh', 
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        padding: '20px 0'
      }}>
        <ChatInterface />
      </div>
    </>
  );
}