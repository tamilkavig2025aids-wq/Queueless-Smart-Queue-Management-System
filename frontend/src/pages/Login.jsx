import React, { useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Activity, Mail, Lock, Loader2 } from 'lucide-react';

const loginSchema = z.object({
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(1, 'Password is required.').max(128, 'Password is too long.')
});

function Login() {
    const { login } = useAuth();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' }
    });
    const onSubmit = async (values) => {
        try {
            await login(values.email, values.password);
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Login failed. Please try again.');
        }
    };

    const [serverError, setServerError] = useState('');
    const submit = async (values) => {
        setServerError('');
        try { await onSubmit(values); }
        catch (error) { setServerError(error.message); }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-brand">
                    <Activity size={32} />
                    <h1>QUEueless</h1>
                    <p>Smart Queue Management System</p>
                </div>
                <h2>Welcome back!</h2>
                <p className="auth-description">Login to manage your queue experience.</p>
                <form onSubmit={handleSubmit(submit)} noValidate>
                    <label htmlFor="login-email">Email address</label>
                    <div className="auth-input">
                        <Mail size={18} />
                        <input id="login-email" type="email" placeholder="Enter your email" autoComplete="email" {...register('email')} />
                    </div>
                    {errors.email && <p className="auth-error">{errors.email.message}</p>}

                    <label htmlFor="login-password">Password</label>
                    <div className="auth-input">
                        <Lock size={18} />
                        <input id="login-password" type="password" placeholder="Enter your password" autoComplete="current-password" {...register('password')} />
                    </div>
                    {errors.password && <p className="auth-error">{errors.password.message}</p>}
                    {serverError && <p className="auth-error">{serverError}</p>}

                    <button type="submit" className="auth-button" disabled={isSubmitting}>
                        {isSubmitting ? <><Loader2 size={18} /> Logging in...</> : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;
