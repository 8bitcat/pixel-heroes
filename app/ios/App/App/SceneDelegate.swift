import UIKit
import Capacitor
import WebKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = Stats8Brygga()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

// 8bitcat-statistiken (stats-server/README steg 4, rapporten p202): JavaScript kan inte se TestFlight, så kanalen sätts
// här före sidan laddas (window.STATS8_KANAL, läses av js/stats8.js). TestFlight-kvittot heter sandboxReceipt.
// Bygget görs med SceneDelegate (ios-linux/forbered.sh), därför ligger klassen här (samma som Eldvakt).
class Stats8Brygga: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        let kanal = Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt" ? "testflight" : "appstore"
        webView?.configuration.userContentController.addUserScript(WKUserScript(
            source: "window.STATS8_KANAL='\(kanal)';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
    }
}
