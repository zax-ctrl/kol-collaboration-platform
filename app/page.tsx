'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';

interface LoginFormValues {
  account: string;
  password: string;
}

const ADMIN_ACCOUNT = 'admin';
const ADMIN_PASSWORD = 'link1218';

export default function Home() {
  const [isAuthed, setIsAuthed] = useState(false);
  const form = useForm<LoginFormValues>({
    defaultValues: { account: '', password: '' },
  });

  const onSubmit = (values: LoginFormValues) => {
    if (values.account === ADMIN_ACCOUNT && values.password === ADMIN_PASSWORD) {
      setIsAuthed(true);
    } else {
      alert('帳號或密碼錯誤，請再試一次');
    }
  };

  return (
    <main className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">KOL 協作管理主控台</h1>
          <p className="text-muted-foreground text-sm">
            僅供內部同事使用 · 客戶畫面皆透過專用連結進入
          </p>
        </div>

        {!isAuthed ? (
          <Card>
            <CardHeader>
              <CardTitle>同事登入</CardTitle>
              <CardDescription>請輸入統一帳號與密碼進入主控台</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="account"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>帳號</FormLabel>
                        <FormControl>
                          <Input autoComplete="username" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>密碼</FormLabel>
                        <FormControl>
                          <Input type="password" autoComplete="current-password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    登入主控台
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>內部管理（PM 主控台）</CardTitle>
                <CardDescription>管理專案與 KOL，並為客戶建立專用連結</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/internal/campaigns" className="block">
                  <Button className="w-full" variant="default">
                    專案管理
                  </Button>
                </Link>
                <Link href="/internal/kol" className="block">
                  <Button className="w-full" variant="outline">
                    KOL 列表
                  </Button>
                </Link>
                <Link href="/internal/kol/new" className="block">
                  <Button className="w-full" variant="outline">
                    新增 KOL
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>客戶畫面控管說明</CardTitle>
                <CardDescription>
                  客戶端只能透過專案頁面的「取得客戶連結」進入，例如：<code>/view/[token]</code>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  - 不再從首頁直接提供客戶入口連結。<br />
                  - 每個專案由同事在「專案管理 &gt; 單一專案」頁面點擊「取得客戶連結」，再提供給對應客戶。<br />
                  - 客戶連結會對應到目前實作好的提案展示畫面（報價、專案組合、過往成效與預估觸及等）。
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
