# Bulk Image Studio 0.1
اینڈرائیڈ فون کے لیے مقامی امیج جنریشن کا آزمائشی ورژن۔

## GitHub Pages
1. نئی public repository بنائیں۔ ZIP کھول کر اندر کی فائلیں اور vendor فولڈر repository کی مرکزی سطح پر اپلوڈ کریں۔ index.html مرکزی سطح پر ہونا چاہیے۔
2. Settings → Pages → Deploy from a branch → main → / (root) → Save۔
3. Pages کا HTTPS لنک Chrome میں کھولیں۔ فون چیک کریں، ایک پرامپٹ درج کریں، سین شامل کریں، پھر اسی سین پر تصویر بنائیں دبائیں۔ ویب پیج کھلا رکھیں۔
4. پہلی تصویر بن جائے تو مزید پرامپٹس الگ سطروں میں شامل کریں۔ ہر سین کا نمبر دوبارہ بنانے پر برقرار رہتا ہے۔

## Runtime
The browser fetches static model files from Hugging Face and ONNX Runtime Web 1.24.3 from jsDelivr. No inference endpoint, API key or build step. Models are cached per origin. Model files total approximately 1.74 GB for the quantized no-fp16 variant. A free space estimate alone cannot guarantee enough RAM, GPU buffer capacity or operator support. This experimental version generates square 512 × 512 PNGs. The per-scene timer includes initial downloads and session preparation. Browser data clearing removes cached models and saved scenes. Export PNGs or ZIP for long-term storage.

Model: stabilityai/sd-turbo, converted by gizza-ai/sd-turbo-web. See MODEL-LICENSE.md and NOTICE. JavaScript tokenizer and ZIP licenses are in vendor/.
