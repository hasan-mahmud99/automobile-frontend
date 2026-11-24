import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Parts Business Management Solution | Automobile & Bike ERP",
    template: "%s | Parts Business Management Solution",
  },
  description:
    "Complete Automobile and Bike Parts Business Management ERP — POS, Inventory, Sales, Purchase, Accounts and Analytics.",
  icons: {
    icon: [
      { url: "/favicon.png?v=2", type: "image/png" },
      { url: "/favicon.ico?v=2", type: "image/x-icon" },
      { url: "/favicon.png?v=2", sizes: "64x64", type: "image/png" },
      { url: "/favicon.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/favicon.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.png?v=2",
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.png?v=2" type="image/png" />
        <link rel="shortcut icon" href="/favicon.ico?v=2" type="image/x-icon" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined') return;
                try {
                  // 1. Filter out console errors triggered by browser extension attribute injections (Bitwarden / bis_skin_checked)
                  var origError = console.error;
                  console.error = function() {
                    for (var i = 0; i < arguments.length; i++) {
                      var arg = arguments[i];
                      var text = (typeof arg === 'string' ? arg : (arg && arg.message ? arg.message : (arg && arg.stack ? arg.stack : '')));
                      if (typeof text === 'string' && (text.indexOf('bis_skin_checked') !== -1 || (text.indexOf('hydration') !== -1 && text.indexOf('bis_skin') !== -1))) {
                        return;
                      }
                    }
                    return origError.apply(console, arguments);
                  };

                  var origWarn = console.warn;
                  console.warn = function() {
                    for (var i = 0; i < arguments.length; i++) {
                      var arg = arguments[i];
                      var text = (typeof arg === 'string' ? arg : (arg && arg.message ? arg.message : (arg && arg.stack ? arg.stack : '')));
                      if (typeof text === 'string' && (text.indexOf('bis_skin_checked') !== -1 || (text.indexOf('hydration') !== -1 && text.indexOf('bis_skin') !== -1))) {
                        return;
                      }
                    }
                    return origWarn.apply(console, arguments);
                  };

                  // 2. Prevent setAttribute from setting bis_skin_checked
                  var origSetAttr = Element.prototype.setAttribute;
                  Element.prototype.setAttribute = function(name, value) {
                    if (name === 'bis_skin_checked') return;
                    return origSetAttr.apply(this, arguments);
                  };

                  // 3. Remove existing bis_skin_checked attributes
                  function cleanAttr(node) {
                    if (node && node.nodeType === 1) {
                      if (node.hasAttribute('bis_skin_checked')) node.removeAttribute('bis_skin_checked');
                      if (node.children) {
                        for (var i = 0; i < node.children.length; i++) cleanAttr(node.children[i]);
                      }
                    }
                  }

                  var obs = new MutationObserver(function(muts) {
                    for (var i = 0; i < muts.length; i++) {
                      var m = muts[i];
                      if (m.type === 'attributes' && m.attributeName === 'bis_skin_checked') {
                        m.target.removeAttribute('bis_skin_checked');
                      } else if (m.type === 'childList') {
                        for (var j = 0; j < m.addedNodes.length; j++) {
                          cleanAttr(m.addedNodes[j]);
                        }
                      }
                    }
                  });
                  obs.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['bis_skin_checked'], childList: true });
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
