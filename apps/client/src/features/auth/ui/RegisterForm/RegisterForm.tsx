'use client';

import { Form, message } from 'antd';
import { useRouter } from 'next/navigation';
import { Button, Input, PasswordInput } from '../../../../shared/ui';
import { useRegisterMutation } from '../../../../shared/api';
import { useAppDispatch } from '../../../../shared/hooks';
import { setUser } from '../../model/authSlice';
import styles from './RegisterForm.module.scss';

interface RegisterFormValues {
  email: string;
  displayName: string;
  password: string;
  confirmPassword: string;
}

export function RegisterForm() {
  const [form] = Form.useForm();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();

  const handleSubmit = async (values: RegisterFormValues) => {
    if (values.password !== values.confirmPassword) {
      message.error('Passwords do not match');
      return;
    }

    try {
      const result = await register({
        email: values.email,
        displayName: values.displayName,
        password: values.password,
      }).unwrap();
      dispatch(setUser(result.user as any));
      message.success('Registration successful!');
      router.push('/dashboard');
    } catch (error: any) {
      message.error(error?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Create Account</h1>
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
          name="displayName"
          label="Display Name"
          rules={[
            { required: true, message: 'Please enter your display name' },
            { min: 2, message: 'Display name must be at least 2 characters' },
          ]}
        >
          <Input placeholder="Enter your display name" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: 'Please enter your password' },
            { min: 8, message: 'Password must be at least 8 characters' },
          ]}
        >
          <PasswordInput placeholder="Create a password" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          rules={[
            { required: true, message: 'Please confirm your password' },
          ]}
        >
          <PasswordInput placeholder="Confirm your password" />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={isLoading}
            block
          >
            Register
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
