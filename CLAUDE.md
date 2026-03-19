# CLAUDE.md

## Project Overview

勤怠管理システム。従業員マスタの管理、出退勤打刻、勤怠記録の一覧・編集、ダッシュボードでの出勤状況確認を行う。

## Tech Stack

- Next.js 16 (App Router) / React 19 / TypeScript 5.9
- Prisma 5.22 + PostgreSQL
- Tailwind CSS v4（`@tailwindcss/postcss`、カスタムカラーは `globals.css` の `@theme` で定義）
- レスポンシブ対応（モバイルファースト、`md:` ブレークポイントでPC向けレイアウト）
- UIは全て日本語

## Commands

```bash
npm run dev              # 開発サーバー起動（port 3005）
npm run build            # プロダクションビルド
npm run prisma:migrate   # DBマイグレーション実行
npm run prisma:generate  # Prismaクライアント生成
npm run prisma:seed      # サンプルデータ投入
```

## Architecture

### データモデル（2テーブル）

- **Employee** - 従業員マスタ（employeeCode はユニーク、EMP-001形式）
- **AttendanceRecord** - 勤怠記録（employeeId + date でユニーク、1日1レコード）

### API構成

| エンドポイント | メソッド | 機能 |
|---|---|---|
| `/api/employees` | GET/POST | 従業員一覧・登録（?search= で部分一致、?department= で部署絞込）|
| `/api/employees/[id]` | GET/PUT/DELETE | 従業員詳細・更新・削除（勤怠記録がある場合は論理削除）|
| `/api/attendance` | GET/POST | 勤怠一覧・登録（?employeeId=, ?month=YYYY-MM, ?date=YYYY-MM-DD）|
| `/api/attendance/[id]` | GET/PUT/DELETE | 勤怠記録詳細・更新・削除 |
| `/api/attendance/clock` | POST | 出勤/退勤打刻（action: "clockIn" / "clockOut"）|
| `/api/dashboard` | GET | ダッシュボード集計データ |

### フロントエンド構成

- `/` - ダッシュボード（統計カード、本日の出勤状況一覧）
- `/clock` - 出退勤打刻（従業員選択、リアルタイム時刻表示、出勤/退勤ボタン）
- `/employees` - 従業員一覧・検索・CRUD
- `/employees/new` - 従業員登録
- `/employees/[id]/edit` - 従業員編集
- `/attendance` - 勤怠一覧（従業員別・月別フィルタ、月合計表示）
- `/attendance/[id]/edit` - 勤怠記録編集

## Conventions

- パスエイリアス: `@/*` → `./src/*`
- エラーメッセージは日本語で返す
- Prismaクライアントは `src/lib/prisma.ts` でシングルトン管理
- 勤務時間計算ユーティリティは `src/lib/attendance-utils.ts`
- APIのHTTPステータス: 201（作成）、400（バリデーション）、404（未存在）、409（重複）
- スタイリング: Tailwind CSS ユーティリティクラスを直接使用（カスタムCSSクラスは使わない）
- レスポンシブ: モバイル縦積み → `md:` 以上で横並び（フォーム・検索バー・ナビ）、テーブルは `overflow-x-auto` で横スクロール
