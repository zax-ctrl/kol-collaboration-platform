import { redirect } from 'next/navigation';

/**
 * /external 無獨立頁面，導向 KOL 展示
 */
export default function ExternalIndexPage() {
  redirect('/external/showcase');
}
