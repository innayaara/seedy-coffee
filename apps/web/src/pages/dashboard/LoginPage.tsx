import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PATHS } from '@/app/paths';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import Spinner from '@/components/ui/Spinner';
import { toast } from '@/components/ui/toast.store';
import { SITE } from '@/content/siteContent';
import { useCurrentUser, useLogin } from '@/features/auth/hooks';
import { getErrorMessage } from '@/lib/errorMessages';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email wajib diisi').email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? PATHS.dashboard.orders;

  const { data: user, isPending } = useCurrentUser();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  if (isPending) return <Spinner />;
  if (user) return <Navigate to={from} replace />;

  const onSubmit = (values: LoginForm) =>
    login.mutate(values, {
      onSuccess: () => navigate(from, { replace: true }),
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  return (
    <div className="flex min-h-screen items-center justify-center bg-sand/50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-serif text-3xl font-semibold tracking-[0.2em]">
            {SITE.brand.wordmark}
          </p>
          <p className="mt-1 text-[0.55rem] tracking-[0.3em] text-caramel uppercase">
            Dashboard staf & admin
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-3xl bg-foam p-7 shadow-[0_30px_60px_-35px_rgba(42,28,21,0.5)]"
        >
          <Field label="Email" error={errors.email?.message}>
            <input
              {...register('email')}
              type="email"
              autoComplete="username"
              className="field-input"
            />
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <input
              {...register('password')}
              type="password"
              autoComplete="current-password"
              className="field-input"
            />
          </Field>
          <Button type="submit" size="lg" loading={login.isPending} className="w-full uppercase">
            Masuk
          </Button>
        </form>
      </div>
    </div>
  );
}
