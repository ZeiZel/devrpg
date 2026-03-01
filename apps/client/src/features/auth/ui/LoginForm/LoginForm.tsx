'use client';

import { useState } from 'react';
import { Form, message } from 'antd';
import { useRouter } from 'next/navigation';
import { Button, Input, PasswordInput } from '../../../../shared/ui';
import { useLoginMutation } from '../../../../shared/api';
import { useAppDispatch } from '../../../../shared/hooks';
import { setUser } from '../../model/authSlice';
import styles from './LoginForm.module.scss';

interface LoginFormValues {
  email: string;
  password: string;
}

export function LoginForm() {
  const [form] = Form.useForm();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (values: LoginFormValues) => {
    try {
      const result = await login(values).unwrap();
      dispatch(setUser(result.user as any));
      message.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      message.error(error?.data?.message || 'Login failed');
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Login</h1>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        className={styles.form}
      >
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input placeholder="Enter your email" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: 'Please enter your password' },
            { min: 8, message: 'Password must be at least 8 characters' },
          ]}
        >
          <PasswordInput placeholder="Enter your password" />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={isLoading}
            block
          >
            Login
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
