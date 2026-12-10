import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SanityImageSource } from '@sanity/image-url';

export const CART_TTL_MS = 12 * 60 * 60 * 1000;

export type CartItem = {
	wineId: string;
	name: string;
	vintage: number;
	slug: string;
	price: number;
	image: SanityImageSource | null;
	quantity: number;
};

type CartState = {
	items: CartItem[];
	createdAt: number | null;
};

type CartStore = CartState & {
	hasHydrated: boolean;

	addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
	removeItem: (wineId: string) => void;
	increaseQuantity: (wineId: string) => void;
	decreaseQuantity: (wineId: string) => void;
	clearCart: () => void;
	checkExpiration: () => void;
};

const EMPTY_CART: CartState = { items: [], createdAt: null };

const isExpired = ({ createdAt }: CartState) =>
	createdAt !== null && Date.now() - createdAt >= CART_TTL_MS;

let expiryTimer: ReturnType<typeof setTimeout> | undefined;

const scheduleExpiry = (createdAt: number | null) => {
	clearTimeout(expiryTimer);
	if (createdAt === null) return;

	const delay = Math.max(createdAt + CART_TTL_MS - Date.now(), 0);
	expiryTimer = setTimeout(() => useCartStore.getState().clearCart(), delay);
};

const changeQuantity = (items: CartItem[], wineId: string, delta: number) =>
	items
		.map((item) =>
			item.wineId === wineId ? { ...item, quantity: item.quantity + delta } : item,
		)
		.filter((item) => item.quantity > 0);

export const useCartStore = create<CartStore>()(
	persist(
		(set, get) => {
			const update = (change: (items: CartItem[]) => CartItem[]) => {
				const state = get();
				const current = isExpired(state) ? EMPTY_CART : state;
				const items = change(current.items);
				const createdAt = items.length > 0 ? (current.createdAt ?? Date.now()) : null;

				set({ items, createdAt });
				scheduleExpiry(createdAt);
			};

			return {
				...EMPTY_CART,
				hasHydrated: false,

				addItem: (item, quantity = 1) =>
					update((items) =>
						items.some((i) => i.wineId === item.wineId)
							? changeQuantity(items, item.wineId, quantity)
							: [...items, { ...item, quantity }],
					),
				removeItem: (wineId) => update((items) => items.filter((i) => i.wineId !== wineId)),
				increaseQuantity: (wineId) => update((items) => changeQuantity(items, wineId, 1)),
				decreaseQuantity: (wineId) => update((items) => changeQuantity(items, wineId, -1)),
				clearCart: () => update(() => []),
				checkExpiration: () => {
					if (isExpired(get())) get().clearCart();
				},
			};
		},
		{
			name: 'rubinowa-cart',
			storage: createJSONStorage(() => localStorage),
			partialize: ({ items, createdAt }) => ({ items, createdAt }),
			skipHydration: true,
			merge: (persisted, current) => {
				const stored = { ...EMPTY_CART, ...(persisted as Partial<CartState>) };
				return { ...current, ...(isExpired(stored) ? EMPTY_CART : stored) };
			},
			onRehydrateStorage: () => (_state, error) => {
				if (error) {
					useCartStore.setState({ ...EMPTY_CART, hasHydrated: true });
					return;
				}

				useCartStore.setState({ hasHydrated: true });
				scheduleExpiry(useCartStore.getState().createdAt);
			},
		},
	),
);

// Call once on the client (e.g. in a useEffect); returns a cleanup function.
export const rehydrateCartStore = () => {
	const handleVisibilityChange = () => {
		if (document.visibilityState === 'visible') useCartStore.getState().checkExpiration();
	};

	document.addEventListener('visibilitychange', handleVisibilityChange);
	useCartStore.persist.rehydrate();

	return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
};
