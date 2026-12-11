
import React, { useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import {
    Activity,
    Mail,
    Lock,
    Loader2,
    User,
    UserPlus,
    LogIn
} from 'lucide-react';

const loginSchema = z.object({
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(1, 'Password is required.').max(128, 'Password is too long.')
});

const registerSchema = z.object({
    name: z.string().trim().min(2, 'Name must contain at least 2 characters.').max(80),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must contain at least 8 characters.').max(128)
});

function Login() {
    const { login, register: createAccount } = useAuth();

    const [isRegister, setIsRegister] = useState(false);
    const [serverError, setServerError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(isRegister ? registerSchema : loginSchema),
        defaultValues: {
            name: '',
            email: '',
            password: ''
        }
    });

    const submit = async (values) => {
        setServerError('');
        setSuccessMessage('');

        try {
            if (isRegister) {
                await createAccount(
                    values.name,
                    values.email,
                    values.password
                );
                setSuccessMessage('Account created successfully!');
            } else {
                await login(values.email, values.password);
            }
        } catch (error) {
            setServerError(
                error.response?.data?.message ||
                error.message ||
                'Something went wrong. Please try again.'
            );
        }
    };

    const switchMode = () => {
        setIsRegister((previous) => !previous);
        setServerError('');
        setSuccessMessage('');
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-brand">
                    <Activity size={32} />
                    <h1>QUEueless</h1>
                    <p>Smart Queue Management System</p>
                </div>

                <h2>{isRegister ? 'Create your account' : 'Welcome back!'}</h2>

                <p className="auth-description">
                    {isRegister
                        ? 'Register as a customer to manage your queue.'
                        : 'Login to manage your queue experience.'}
                </p>

                <form onSubmit={handleSubmit(submit)} noValidate>

                    {isRegister && (
                        <>
                            <label htmlFor="register-name">Full name</label>
                            <div className="auth-input">
                                <User size={18} />
                                <input
                                    id="register-name"
                                    type="text"
                                    placeholder="Enter your name"
                                    autoComplete="name"
                                    {...register('name')}
                                />
                            </div>
                            {errors.name && (
                                <p className="auth-error">{errors.name.message}</p>
                            )}
                        </>
                    )}

                    <label htmlFor="login-email">Email address</label>
                    <div className="auth-input">
                        <Mail size={18} />
                        <input
                            id="login-email"
                            type="email"
                            placeholder="Enter your email"
                            autoComplete="email"
                            {...register('email')}
                        />
                    </div>
                    {errors.email && (
                        <p className="auth-error">{errors.email.message}</p>
                    )}

                    <label htmlFor="login-password">Password</label>
                    <div className="auth-input">
                        <Lock size={18} />
                        <input
                            id="login-password"
                            type="password"
                            placeholder={isRegister ? 'Create a password (8+ characters)' : 'Enter your password'}
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            {...register('password')}
                        />
                    </div>
                    {errors.password && (
                        <p className="auth-error">{errors.password.message}</p>
                    )}

                    {serverError && (
                        <p className="auth-error">{serverError}</p>
                    )}

                    {successMessage && (
                        <p style={{ color: 'green', marginTop: '12px' }}>
                            {successMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 size={18} />
                                Processing...
                            </>
                        ) : isRegister ? (
                            <>
                                <UserPlus size={18} />
                                Create Account
                            </>
                        ) : (
                            <>
                                <LogIn size={18} />
                                Login
                            </>
                        )}
                    </button>

                </form>

                <p style={{ textAlign: 'center', marginTop: '20px' }}>
                    {isRegister
                        ? 'Already have an account? '
                        : "Don't have a customer account? "}

                    <button
                        type="button"
                        onClick={switchMode}
                        style={{
                            border: 'none',
                            background: 'none',
                            color: '#2563eb',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        {isRegister ? 'Login' : 'Create Account'}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Login;
