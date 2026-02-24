import { redirect } from 'next/navigation';

/**
 * /internal 無獨立頁面，導向專案管理
 */
export default function InternalIndexPage() {
  redirect('/internal/campaigns');
}
