# 勤怠管理システム

従業員の出退勤打刻・勤怠記録管理・勤務時間集計を行うWebアプリケーションです。

## 機能

- **ダッシュボード** - 今月の統計（出勤日数・総勤務時間・平均勤務時間）、本日の出勤状況一覧
- **出退勤打刻** - 従業員を選択してワンクリックで出勤・退勤を記録
- **従業員管理** - 従業員の登録・編集・削除、名前・部署での検索
- **勤怠一覧** - 従業員別・月別フィルタ、勤務時間の自動計算、月合計表示

## 技術スタック

- [Next.js](https://nextjs.org/) 16 (App Router)
- TypeScript
- [Prisma](https://www.prisma.io/) + PostgreSQL
- [Tailwind CSS](https://tailwindcss.com/) v4
- レスポンシブ対応

## セットアップ

### 前提条件

- Node.js 18以上
- PostgreSQL

### 手順

```bash
# 依存パッケージのインストール
npm install

# 環境変数の設定
cp .env.example .env
# .env の DATABASE_URL を自分の環境に合わせて編集

# データベースのマイグレーション
npx prisma migrate dev --name init

# サンプルデータの投入
npm run prisma:seed

# 開発サーバーの起動
npm run dev
```

http://localhost:3005 でアクセスできます。

## 環境変数

| 変数名 | 説明 | 例 |
|--------|------|-----|
| `DATABASE_URL` | PostgreSQL接続URL | `postgresql://postgres:postgres@localhost:5432/attendance_system` |

## スクリプト

| コマンド | 説明 |
|----------|------|
| `npm run dev` | 開発サーバー起動（port 3005） |
| `npm run build` | プロダクションビルド |
| `npm run start` | プロダクションサーバー起動 |
| `npm run prisma:migrate` | DBマイグレーション実行 |
| `npm run prisma:generate` | Prismaクライアント生成 |
| `npm run prisma:seed` | サンプルデータ投入 |

## データベース

### Employee（従業員マスタ）

| カラム | 型 | 説明 |
|--------|------|------|
| id | Int | PK |
| employeeCode | String | 従業員番号（EMP-001形式） |
| name | String | 氏名 |
| department | String | 部署 |
| position | String | 役職 |
| isActive | Boolean | 有効フラグ |

### AttendanceRecord（勤怠記録）

| カラム | 型 | 説明 |
|--------|------|------|
| id | Int | PK |
| employeeId | Int | FK → Employee |
| date | DateTime | 勤務日 |
| clockIn | DateTime | 出勤時刻 |
| clockOut | DateTime? | 退勤時刻 |
| breakMinutes | Int | 休憩時間（分、デフォルト60） |
| note | String? | 備考 |

※ employeeId + date でユニーク制約（1日1レコード）
