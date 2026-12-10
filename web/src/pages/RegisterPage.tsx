import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/auth-context';
import { GoogleButton } from '../auth/GoogleButton';
import { Alert, Button, Field, Input } from '../components/ui';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Uma função só para atualizar qualquer campo do formulário
  const update = (field: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: e.target.value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    // Validações rápidas no navegador; a API valida de novo (nunca confie só no front)
    if (form.password.length < 8) {
      setError('A senha precisa ter pelo menos 8 caracteres');
      return;
    }
    if (form.password !== form.confirm) {
      setError('As senhas não conferem');
      return;
    }

    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Comece a organizar suas receitas e despesas.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}

        <Field label="Nome" htmlFor="name">
          <Input
            id="name"
            autoComplete="name"
            required
            value={form.name}
            onChange={update('name')}
          />
        </Field>

        <Field label="E-mail" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={update('email')}
          />
        </Field>

        <Field label="Senha (mínimo 8 caracteres)" htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            value={form.password}
            onChange={update('password')}
          />
        </Field>

        <Field label="Confirme a senha" htmlFor="confirm">
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            required
            value={form.confirm}
            onChange={update('confirm')}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Criando conta...' : 'Criar conta'}
        </Button>
      </form>

      <GoogleButton onError={setError} />

      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-blue-700 hover:underline">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
