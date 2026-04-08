use tauri::{Manager};
use window_vibrancy::{apply_blur, apply_mica, NSVisualEffectMaterial};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            // 当第二个实例启动时，激活第一个实例的窗口
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();

            // 1. 窗口样式适配（毛玻璃/Mica）
            #[cfg(target_os = "macos")]
            apply_blur(&window, Some(NSVisualEffectMaterial::AppearanceBased))
                .expect("Unsupported platform! 'apply_blur' is only supported on macOS");

            #[cfg(target_os = "windows")]
            {
                // 优先使用 Mica 效果
                let _ = apply_mica(&window, None);
            }

            // 2. 解决窗口恢复时的“跳跃”和闪烁
            // 由于 tauri.conf.json 中设置了 "visible": false，
            // 此时窗口在后台已经由 window-state 插件恢复了坐标。
            // 我们在 setup 最后显示它，确保用户看到的第一个画面就是正确的位置。
            let window_clone = window.clone();
            std::thread::spawn(move || {
                // 给一点点延迟（~10ms）确保 window-state 插件已经完成了坐标应用
                std::thread::sleep(std::time::Duration::from_millis(10));
                let _ = window_clone.show();
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
