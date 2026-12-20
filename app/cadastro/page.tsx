import { redirect } from 'next/navigation';

/** A rota antiga /cadastro foi substituída por /customers. Mantém links antigos funcionando. */
export default function CadastroRedirect() {
  redirect('/customers');
}
