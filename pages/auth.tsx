import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebaseServices';
import styles from '../styles/Auth.module.css';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!auth) return;
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push('/');
      }
    });
    
    return () => unsubscribe();
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setError('Firebase not configured');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setIsLoading(false);
          return;
        }
        await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      }
    } catch (error: any) {
      setError(error.message || 'Authentication failed');
    }
    
    setIsLoading(false);
  };

  const handleGoogleAuth = async () => {
    if (!auth) {
      setError('Firebase not configured');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      setError(error.message || 'Google authentication failed');
    }
    
    setIsLoading(false);
  };

  return (
    <div className={styles.container}>
      {/* Background Elements */}
      <div className={styles.backgroundElements}>
        <div className={styles.floatingElement1}></div>
        <div className={styles.floatingElement2}></div>
        <div className={styles.floatingElement3}></div>
      </div>

      <div className={styles.authContainer}>
        <div className={styles.authCard}>
          {/* Header */}
          <div className={styles.header}>
            <button 
              onClick={() => router.push('/')}
              className={styles.backButton}
            >
              <ArrowLeft size={20} />
            </button>
            <div className={styles.logo}>
              <img src="/bbLogo.svg" alt="blubeez logo" className={styles.logoIcon} />
              <span className={styles.logoText}>blubeez</span>
            </div>
          </div>

          {/* Auth Form */}
          <div className={styles.formContainer}>
            <div className={styles.formHeader}>
              <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
              <p>{isLogin ? 'Sign in to continue planning your perfect trips' : 'Join thousands of happy travelers'}</p>
            </div>

            {/* Social Auth */}
            <button 
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className={styles.googleButton}
            >
              <div className={styles.googleIcon}>G</div>
              {isLogin ? 'Continue with Google' : 'Sign up with Google'}
            </button>

            <div className={styles.divider}>
              <span>or</span>
            </div>

            {error && (
              <div className={styles.error}>
                {error}
              </div>
            )}

            {/* Email Form */}
            <form onSubmit={handleSubmit} className={styles.form}>
              {!isLogin && (
                <div className={styles.inputGroup}>
                  <div className={styles.inputWrapper}>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Full name"
                      className={styles.input}
                      required={!isLogin}
                    />
                  </div>
                </div>
              )}

              <div className={styles.inputGroup}>
                <div className={styles.inputWrapper}>
                  <Mail className={styles.inputIcon} size={18} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Email address"
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <div className={styles.inputWrapper}>
                  <Lock className={styles.inputIcon} size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Password"
                    className={styles.input}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={styles.passwordToggle}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className={styles.inputGroup}>
                  <div className={styles.inputWrapper}>
                    <Lock className={styles.inputIcon} size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm password"
                      className={styles.input}
                      required={!isLogin}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={styles.submitButton}
              >
                {isLoading ? (
                  <div className={styles.spinner}></div>
                ) : (
                  isLogin ? 'Sign in' : 'Create account'
                )}
              </button>
            </form>

            {/* Switch Mode */}
            <div className={styles.switchMode}>
              <span>
                {isLogin ? "Don't have an account?" : 'Already have an account?'}
              </span>
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className={styles.switchButton}
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </div>

            {isLogin && (
              <div className={styles.forgotPassword}>
                <button type="button" className={styles.forgotButton}>
                  Forgot your password?
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
