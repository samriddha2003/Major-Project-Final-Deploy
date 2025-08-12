import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';
import { User } from '../../types';

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!email || !password || !age || !gender || !phone) {
        setError('Please fill in all fields.');
        setIsLoading(false);
        return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setIsLoading(false);
      return;
    }
    
    setTimeout(() => {
      const existingUsers = JSON.parse(localStorage.getItem('mindwell-users') || '[]');
      const userExists = existingUsers.some((user: any) => user.email === email);

      if (userExists) {
        setError('An account with this email already exists.');
        setIsLoading(false);
      } else {
        const newUser: User = { 
            id: new Date().toISOString(),
            email, 
            age: parseInt(age, 10), 
            gender, 
            phone
        };
        // In a real app, you'd also save the password securely. We omit it here for simplicity.
        const usersForDb = [...existingUsers, { email: newUser.email, age: newUser.age, gender: newUser.gender, phone: newUser.phone }];
        localStorage.setItem('mindwell-users', JSON.stringify(usersForDb));
        
        login(newUser);
        setIsLoading(false);
        navigate('/dashboard');
      }
    }, 1000);
  };

  const inputClass = "appearance-none relative block w-full px-3 py-3 border border-gray-300 dark:border-slate-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-slate-700/80 focus:outline-none focus:ring-teal-500 focus:border-teal-500 focus:z-10 sm:text-sm";

  return (
    <div className="flex items-center justify-center animate-fade-in-up">
      <div className="max-w-md w-full space-y-8 p-10 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm shadow-2xl rounded-2xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
            Create a new account
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm space-y-4">
              <input id="email-address" name="email" type="email" autoComplete="email" required className={`${inputClass} rounded-md`} placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
              <div className="flex gap-4">
                <input id="age" name="age" type="number" required className={`${inputClass} rounded-md`} placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} />
                <select id="gender" name="gender" required value={gender} onChange={e => setGender(e.target.value)} className={`${inputClass} rounded-md`}>
                    <option value="" disabled>Gender...</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Non-binary</option>
                    <option>Prefer not to say</option>
                </select>
              </div>
              <input id="phone" name="phone" type="tel" autoComplete="tel" required className={`${inputClass} rounded-md`} placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <input id="password" name="password" type="password" required className={`${inputClass} rounded-md`} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <input id="confirm-password" name="confirm-password" type="password" required className={`${inputClass} rounded-md`} placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
          {error && <p className="text-red-500 text-sm text-center bg-red-100 dark:bg-red-500/20 py-2 rounded-md">{error}</p>}
          <div>
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Register
            </Button>
          </div>
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-teal-600 dark:text-teal-400 hover:text-teal-500">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;