# 專案設定說明

## 已建立的檔案

### UI 元件
- ✅ `components/ui/button.tsx` - 按鈕元件
- ✅ `components/ui/card.tsx` - 卡片元件
- ✅ `components/ui/checkbox.tsx` - 核取方塊元件
- ✅ `components/ui/form.tsx` - 表單元件（整合 React Hook Form）
- ✅ `components/ui/input.tsx` - 輸入框元件
- ✅ `components/ui/label.tsx` - 標籤元件
- ✅ `components/ui/select.tsx` - 下拉選單元件
- ✅ `components/ui/textarea.tsx` - 文字區域元件

### 工具函數
- ✅ `lib/utils.ts` - cn() 工具函數（用於合併 Tailwind classes）

### 表單元件
- ✅ `components/kol/kol-form.tsx` - KOL 表單元件

## 需要安裝的依賴套件

請執行以下命令安裝必要的依賴：

```bash
npm install react-hook-form @hookform/resolvers zod
npm install class-variance-authority clsx tailwind-merge
npm install @radix-ui/react-checkbox @radix-ui/react-label @radix-ui/react-select @radix-ui/react-slot
npm install lucide-react
```

或者使用 yarn：

```bash
yarn add react-hook-form @hookform/resolvers zod
yarn add class-variance-authority clsx tailwind-merge
yarn add @radix-ui/react-checkbox @radix-ui/react-label @radix-ui/react-select @radix-ui/react-slot
yarn add lucide-react
```

## TypeScript 路徑別名設定

請確認 `tsconfig.json` 中有設定路徑別名：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

## Tailwind CSS 設定

請確認 `tailwind.config.js` 或 `tailwind.config.ts` 中有包含以下設定：

```js
module.exports = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Shadcn UI 需要的顏色變數
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}
```

## CSS 變數設定

請在您的全域 CSS 檔案（例如 `app/globals.css`）中加入以下 CSS 變數：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

## 使用方式

在您的頁面中引入 KOLForm 元件：

```tsx
import { KOLForm } from '@/components/kol/kol-form';

export default function Page() {
  return (
    <div className="container mx-auto py-8">
      <KOLForm />
    </div>
  );
}
```

## 注意事項

1. 確保已安裝所有必要的依賴套件
2. 確認 TypeScript 路徑別名設定正確
3. 確認 Tailwind CSS 設定包含所有必要的顏色變數
4. 確認全域 CSS 檔案已包含 CSS 變數定義
