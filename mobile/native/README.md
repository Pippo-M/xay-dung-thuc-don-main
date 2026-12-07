# NutriAI Android và iOS

Đóng gói giao diện `../NutriAI-App.html` bằng Capacitor 9.1.0; appId `com.pippom.nutriai`.
API mặc định: **https://nutriai-oidm.onrender.com**. Backend, TiDB, Groq và khóa bí mật vẫn chạy trên server; không nhúng vào APK/IPA.

## Cài thư viện và đồng bộ

Yêu cầu Node.js >=24 và npm. Từ `mobile/native`:

```sh
npm ci
npm run sync
```

Đổi máy chủ trước khi build (PowerShell):

```powershell
$env:NUTRIAI_API_URL='https://your-server.example.com'
npm run sync
```

Đặt biến này thành chuỗi rỗng để app hiện màn hình chọn máy chủ khi mở lần đầu. Địa chỉ phải là origin HTTPS, không kèm `/app`, đường dẫn API, query hoặc mật khẩu.

## Android APK

Cài Android Studio/SDK (API 37), JDK 21; đặt `ANDROID_HOME` và `JAVA_HOME`.

```powershell
npm run sync
cd android
.\gradlew.bat assembleDebug --no-daemon
```

APK: `android/app/build/outputs/apk/debug/app-debug.apk`. Đây là bản thử có chữ ký debug, có thể cài trực tiếp trên Android 8.0 trở lên. Chưa phải bản ký phát hành để đưa lên Google Play. Nếu điện thoại đã cài cùng appId với chữ ký khác, cần sao lưu dữ liệu rồi gỡ bản cũ trước khi cài.

Trên macOS/Linux dùng `chmod +x gradlew && ./gradlew assembleDebug`.

## iOS và IPA

Dự án ở `ios/App/App.xcodeproj`, hỗ trợ iOS 16 trở lên, dùng Swift Package Manager.
Cần **Mac + Xcode tương thích Capacitor 9** để biên dịch. Windows không chạy Xcode.

```sh
npm run sync
npx cap open ios
```

Trong Xcode chọn Team, Bundle Identifier của bạn và Signing & Capabilities. Để cài thử từ Xcode lên thiết bị cá nhân, có thể dùng Personal Team theo giới hạn Apple. Để xuất IPA phân phối qua Ad Hoc/TestFlight/App Store, cần Apple Developer Program, chứng chỉ và provisioning profile phù hợp. Không đổi đuôi ZIP thành IPA để coi là bản đã ký.

Sau khi cấu hình ký trên Mac, xuất IPA bằng Xcode Organizer → Distribute App; hoặc dùng ExportOptions.plist do Xcode tạo:

```sh
APPLE_TEAM_ID=YOUR_TEAM_ID EXPORT_OPTIONS_PLIST=/absolute/path/ExportOptions.plist bash scripts/export-ipa.sh
```

IPA được xuất vào `artifacts/ipa/`. Script không tạo tài khoản Apple, chứng chỉ hoặc profile thay bạn.

## GitHub Actions

Workflow `../../.github/workflows/mobile-build.yml` build APK debug trên Linux và archive iOS **chưa ký** trên macOS. Sau khi mã được đẩy lên GitHub, mở Actions → Build NutriAI Mobile → Run workflow. Tải sản phẩm ở Artifacts. Archive iOS chưa ký dùng để kiểm tra biên dịch, không cài trực tiếp lên iPhone và không phải IPA đã ký.

## Chức năng và giới hạn

- Đăng ký/đăng nhập email, hồ sơ, nhật ký, chat và xuất Excel gọi API hiện có. Cần kiểm thử bằng tài khoản của bạn trên thiết bị thật trước khi phát hành.
- Xuất Excel mở menu chia sẻ native để lưu hoặc gửi tệp.
- Google popup/redirect trên web không dùng trực tiếp trong WebView. Bản native hiện ẩn nút Google; muốn hỗ trợ cần cấu hình Google Sign-In native cho Android/iOS và gửi Firebase ID token về `/api/auth/google`.
- Lịch nhắc vẫn theo cơ chế email hiện có của backend. Chưa thêm push notification hoặc nhắc lịch native.
- Khi backend không hoạt động, app vẫn mở được giao diện nhưng các thao tác đồng bộ/API sẽ thất bại. Không tự chuyển thành tài khoản mô phỏng.
- Không đưa keystore, `.p12`, `.mobileprovision`, khóa DB/Groq/Firebase Admin vào Git.
