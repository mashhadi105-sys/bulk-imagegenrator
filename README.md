# Bulk Image Studio 0.3

آن لائن موڈ پہلے سے منتخب ہے۔ فون پر ماڈل کی ضرورت صرف مقامی موڈ میں ہے۔ پرانے سین اسی GitHub Pages لنک اور براؤزر میں دوبارہ کھلیں گے۔

آن لائن موڈ میں 16:9، 9:16، 4:5 اور 1:1 منتخب کریں۔ نقشے کے نام بعد میں شامل کرنے کے لیے بغیر تحریر والا اختیار منتخب کریں۔ اپڈیٹ پر موجودہ Worker کا کوڈ بھی نئی worker.mjs سے تبدیل کر کے Deploy کریں۔ موجودہ AI binding اور APP_PASSWORD استعمال ہوں گے۔

## پہلی بار آن لائن سروس جوڑیں
1. موجودہ Codespace کی مرکزی سطح پر نئی ZIP اپلوڈ کریں اور اسے کھولیں۔ نئی فائلیں اسی repository اور main برانچ پر push کریں۔
2. Cloudflare کے مفت Workers پلان پر اپنے اکاؤنٹ میں لاگ اِن کریں۔ Dashboard میں Workers & Pages سے Worker بنائیں، Hello World starter منتخب کریں، اور نام bulk-image-online رکھیں۔ Edit Code میں starter کو worker.mjs کے پورے متن سے بدل کر Deploy کریں۔
3. Worker کے Bindings میں Workers AI binding شامل کریں، نام AI رکھیں۔ Settings کے Variables and Secrets میں Secret قسم کا APP_PASSWORD بنائیں۔ اس میں اپنا مضبوط پاس ورڈ رکھیں اور تبدیلیاں Deploy کریں۔ پاس ورڈ صرف Worker اور اپنی ایپ کے پاس ورڈ خانے میں درج کریں۔ اسے GitHub پر اپلوڈ نہ کریں۔
4. Worker کا HTTPS workers.dev لنک کاپی کریں۔ اپنی موجودہ GitHub Pages ایپ میں آن لائن منتخب کریں۔ لنک اور APP_PASSWORD کی اپنی مقرر کردہ قدر درج کریں۔ ایک سین پر تصویر بنائیں یا ناکام سین پر دوبارہ بنائیں دبائیں۔ ایپ اگلی مرتبہ لنک یاد رکھے گی، پاس ورڈ دوبارہ درج کریں۔
5. روزانہ مفت حد پوری ہونے پر قطار رک جائے گی۔ حد بحال ہونے کے بعد ناکام سین دوبارہ بنائیں اور باقی زیرِ انتظار سین چلائیں۔

## Codespaces سے Worker کی متبادل تنصیب
اسی فولڈر میں Cloudflare سے تصدیق شدہ Wrangler کے ذریعے:

```bash
npx wrangler@4 deploy
npx wrangler@4 secret put APP_PASSWORD
```

تعیناتی میں AI binding فائل wrangler.jsonc سے لگتی ہے۔ فرنٹ اینڈ موجودہ GitHub Pages لنک پر رہے گا۔ Worker صرف https://mashhadi105-sys.github.io کو براؤزر سے درخواست کی اجازت دیتا ہے۔ کسی دوسرے اکاؤنٹ میں منتقل کرنے پر worker.mjs میں allowedOrigin بدلیں۔ کبھی Cloudflare اکاؤنٹ کا API token ایپ میں درج نہ کریں۔

## مقامی موڈ
## Runtime
The browser fetches static model files from Hugging Face and ONNX Runtime Web 1.24.3 from jsDelivr. No inference endpoint, API key or build step. Models are cached per origin. Model files total approximately 1.74 GB for the quantized no-fp16 variant. A free space estimate alone cannot guarantee enough RAM, GPU buffer capacity or operator support. This experimental version generates square 512 × 512 PNGs. The per-scene timer includes initial downloads and session preparation. Browser data clearing removes cached models and saved scenes. Export PNGs or ZIP for long-term storage.

Model: stabilityai/sd-turbo, converted by gizza-ai/sd-turbo-web. See MODEL-LICENSE.md and NOTICE. JavaScript tokenizer and ZIP licenses are in vendor/.
