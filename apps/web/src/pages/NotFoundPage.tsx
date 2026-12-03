import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import LinkButton from '@/components/ui/LinkButton';

export default function NotFoundPage() {
  return (
    <Container className="max-w-md py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-sm text-cocoa">
        Alamat yang kamu buka tidak ada atau sudah dipindahkan.
      </p>
      <LinkButton to={PATHS.home} className="mt-7">
        Kembali ke beranda
      </LinkButton>
    </Container>
  );
}
