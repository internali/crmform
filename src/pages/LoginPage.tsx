import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Linkedin, Facebook, Globe, HelpCircle } from 'lucide-react';
import Button from '../components/ui/Button';
import { useAppDispatch } from '../store/store';
import { setCredentials } from '../store/slices/authSlice';
import { useSendOtpMutation, useVerifyOtpMutation } from '../store/api/authApi';

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');

  const [sendOtp, { isLoading: sendingOtp }] = useSendOtpMutation();
  const [verifyOtp, { isLoading: verifying }] = useVerifyOtpMutation();

  const handleSendOtp = async () => {
    setError('');
    try {
      const result = await sendOtp({ email }).unwrap();
      const res = result as Record<string, unknown>;
      if (res.error) {
        setError(String(res.error));
        return;
      }
      setOtpSent(true);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string; error?: string; detail?: string } };
      const msg =
        apiErr?.data?.message ?? apiErr?.data?.error ?? apiErr?.data?.detail;
      setError(msg ?? 'Failed to send OTP. Please try again.');
    }
  };

  const handleLogin = async () => {
    setError('');
    try {
      const result = await verifyOtp({ email, otp }).unwrap();
      console.log('Verify OTP response:', result);

      const res = result as Record<string, unknown>;

      // Backend returns { error: "..." } with 200 status on failure
      if (res.error) {
        setError(String(res.error));
        return;
      }

      // Try common token field names
      const accessToken = (res.access_token ?? res.token ?? res.accessToken ?? '') as string;
      const refreshToken = (res.refresh_token ?? res.refreshToken ?? '') as string;

      if (!accessToken) {
        console.error('Token response shape:', Object.keys(res));
        setError('No token found in response. Check console for response keys.');
        return;
      }

      dispatch(setCredentials({ access_token: accessToken, refresh_token: refreshToken, email }));
      navigate('/onboarding');
    } catch (err) {
      console.error('Verify OTP error:', err);
      setError('Invalid OTP. Please try again.');
    }
  };

  return (
    <div className="flex h-screen">
      {/* Left branding panel */}
      <div className="hidden md:flex w-[60%] bg-linear-to-br from-white to-blue-50 items-center justify-center relative">
        <div className="text-center">
          <div className="mb-6">
            <span className="text-6xl font-extrabold text-text-primary tracking-tight">
              HE<span className="text-primary">A</span>D
            </span>
            <br />
            <span className="text-7xl font-black text-primary tracking-widest">
              ST<span className="relative inline-block"><span className="text-primary">A</span><span className="absolute -top-2 left-1/2 -translate-x-1/2 text-primary-light text-3xl">⚡</span></span>RT
            </span>
          </div>
          <p className="text-lg font-semibold tracking-[0.3em] text-text-secondary uppercase">Simple. Secure. Fast</p>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 bg-primary-dark flex flex-col">
        <div className="flex-1 flex items-center justify-center px-8">
          <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-sm">
            <h2 className="text-xl font-bold text-center text-text-primary mb-6">Login</h2>

            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-text-secondary font-medium">Email Address*</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="border border-border rounded px-3 py-2 text-sm outline-none focus:border-primary"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !otpSent) handleSendOtp();
                  }}
                />
              </div>

              {!otpSent ? (
                <Button fullWidth onClick={handleSendOtp} disabled={sendingOtp || !email}>
                  {sendingOtp ? 'Sending...' : 'Generate OTP'}
                </Button>
              ) : (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-text-secondary font-medium">One Time Password</label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter OTP"
                      className="border border-border rounded px-3 py-2 text-sm outline-none focus:border-primary"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleLogin();
                      }}
                    />
                  </div>
                  <Button fullWidth onClick={handleLogin} disabled={verifying || !otp}>
                    {verifying ? 'Verifying...' : 'Login'}
                  </Button>
                </>
              )}

              {error && <p className="text-xs text-danger text-center">{error}</p>}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 text-white/70">
          <HelpCircle className="w-5 h-5 cursor-pointer hover:text-white" />
          <div className="flex gap-4">
            <Linkedin className="w-5 h-5 cursor-pointer hover:text-white" />
            <Facebook className="w-5 h-5 cursor-pointer hover:text-white" />
            <Globe className="w-5 h-5 cursor-pointer hover:text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
