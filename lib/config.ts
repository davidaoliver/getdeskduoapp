// Each white-label build sets this to their shop's Firestore doc ID.
// When reskinning for a new client, update this value.
//
// Preview mode: the mockup pipeline injects globalThis.__deskduo_preview__.shop.id
// before bundle load, so the value below is read once at module init and gets
// overridden when previewing. Real builds always see the default.
const __previewShopId = (globalThis as { __deskduo_preview__?: { shop?: { id?: string } } })
  .__deskduo_preview__?.shop?.id;
export const SHOP_ID = __previewShopId ?? "shop_001";
