import AppKit
import WebKit
import CoreImage

// The bundled document communicates only over the parent process's pipes.
final class Desk: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, NSWindowDelegate, NSApplicationDelegate {
    let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1140, height: 750),
                          styleMask: [.titled,.closable,.miniaturizable,.resizable],
                          backing: .buffered, defer: false)
    var web: WKWebView!
    private let languageFile = URL(fileURLWithPath: "ui-language")
    private var english: [String:String] = [:]
    private var translations: [String:String] = [:]
    private func localized(_ key: String) -> String { translations[key] ?? key }

    let writeQueue = DispatchQueue(label: "desk.pipe")
    func show() {
        if window.isMiniaturized { window.deminiaturize(nil) }
        NSApp.unhide(nil)
        NSApp.activate(ignoringOtherApps: true)
        window.makeKeyAndOrderFront(nil)
    }
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if smoke {
            DispatchQueue.main.asyncAfter(deadline:.now()+30) { exit(2) }
        } else { show() }
        return true
    }
    func windowShouldClose(_ sender: NSWindow) -> Bool { exit(0) }
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        .terminateNow
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.absoluteString == "about:blank" ? .allow : .cancel)
    }
    // No attachments in the offline window.
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        guard frame.isMainFrame else { completionHandler(nil); return }
        completionHandler(nil)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { exit(1) }
    func deliver(_ packet: [String:Any]) {
        let object = packet
        web.callAsyncJavaScript("window.receive(packet)", arguments:["packet":object],
                                in:nil, in:.page, completionHandler:nil)
    }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let body = message.body as? [String:Any],
              let op = body["op"] as? String, let id = body["id"] as? Int else { return }
        if op == "language", let code = body["code"] as? String, ["zh","en"].contains(code) {
            do {
                try code.write(to: languageFile, atomically: true, encoding: .utf8)
                translations = code == "en" ? english : [:]
                updateMenu()
                deliver(["id":id,"value":code])
            } catch {
                deliver(["id":id,"error":"无法保存语言选择。"])
            }
            return
        }
        if op == "copy" {
            guard let text = body["text"] as? String, !text.isEmpty else {
                deliver(["id":id,"error":"没有可复制的文字。"])
                return
            }
            let board = NSPasteboard.general
            board.clearContents()
            if board.setString(text, forType:.string) {
                deliver(["id":id])
            } else {
                deliver(["id":id,"error":"写入剪贴板失败，请重试。"])
            }
            return
        }
        guard var data = try? JSONSerialization.data(withJSONObject:body) else { return }
        data.append(10)
        forward(data)
    }
    func forward(_ request: Data) {
        writeQueue.async { FileHandle.standardOutput.write(request) }
    }
    private func updateMenu() {
        window.title = "SkydiveWorker · Offline trial / 离线试用"
        let bar = NSMenu()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle:"Quit / 退出", action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        bar.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu = appMenu
        let edit = NSMenu(title:localized("编辑"))
        for (title, action, key) in [(localized("撤销"),"undo:","z"),(localized("重做"),"redo:","Z"),(localized("剪切"),"cut:","x"),
                                     (localized("拷贝"),"copy:","c"),(localized("粘贴"),"paste:","v"),(localized("全选"),"selectAll:","a")] {
            edit.addItem(withTitle:title,action:NSSelectorFromString(action),keyEquivalent:key)
        }
        bar.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu = edit
        NSApp.mainMenu = bar
    }
    func run() throws {
        let config = WKWebViewConfiguration()
        let data = try Data(contentsOf: URL(fileURLWithPath: "desk.en.json"))
        english = try JSONDecoder().decode([String:String].self, from: data)
        let language = try? String(contentsOf: languageFile, encoding: .utf8).trimmingCharacters(in: .whitespacesAndNewlines)
        translations = language == "en" ? english : [:]
        let catalog = try JSONEncoder().encode(english)
        let source = "window.workerTranslations = " + String(decoding: catalog, as: UTF8.self)
            + "; window.workerEnglish = " + String(language == "en")
        let instrumented = source + (smoke ? "; window.practiceSmoke = true" : "")
        config.userContentController.addUserScript(WKUserScript(
            source: instrumented, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.websiteDataStore = .nonPersistent()
        config.userContentController.add(self,name:"desk")
        web = WKWebView(frame:window.contentView!.bounds, configuration:config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = false
        window.delegate = self
        window.minSize = NSSize(width:900,height:580)
        window.contentView = web
        window.center()
        updateMenu()
        let page = "desk.html"
        let html = try String(contentsOfFile:page,encoding:.utf8)
        web.loadHTMLString(html,baseURL:nil)
        if smoke {
            DispatchQueue.main.asyncAfter(deadline:.now()+30) { exit(2) }
        } else { show() }
        DispatchQueue.global().async {
            while let line = readLine() {
                guard let obj = try? JSONSerialization.jsonObject(with:Data(line.utf8)) as? [String:Any] else { continue }
                DispatchQueue.main.async {
                    if obj["show"] as? Bool == true { self.show() }
                    else { self.deliver(obj) }
                }
            }
            exit(0)
        }
    }
}

let app = NSApplication.shared
let smoke = CommandLine.arguments.contains("--smoke")
app.setActivationPolicy(smoke ? .prohibited : .regular)
let desk = Desk()
app.delegate = desk
try desk.run()
app.run()
