'use client';

import { useEffect, useRef } from 'react';

import gsap from 'gsap';

import { useGSAP } from '@gsap/react';

import { Button } from '@/src/components/atoms';
import { CartItem } from '@/src/components/molecules';
import { MenuButton } from '../components';

import { formatPrice } from '@/src/libs/utils';

import { rehydrateCartStore, useCartStore } from '@/src/stores/cartStore';
import { useUiStore } from '@/src/stores/uiStore';

import { hardcodedContent } from '@/src/libs/global-content';

gsap.registerPlugin(useGSAP);

const CartDrawer = () => {
	const drawerRef = useRef<HTMLDivElement>(null);
	const backdropRef = useRef<HTMLDivElement>(null);

	const { isCartOpen, closeCart } = useUiStore();
	const {
		items,
		hasHydrated,
		increaseQuantity,
		decreaseQuantity,
	} = useCartStore();

	const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

	useEffect(() => rehydrateCartStore(), []);

	useGSAP(
		() => {
			const drawer = drawerRef.current;
			const backdrop = backdropRef.current;

			if (!drawer || !backdrop) return;

			gsap.to(drawer, {
				xPercent: isCartOpen ? 0 : 100,
				duration: 0.5,
				ease: 'power2.inOut',
				pointerEvents: isCartOpen ? 'auto' : 'none',
			});

			gsap.to(backdrop, {
				opacity: isCartOpen ? 1 : 0,
				duration: 0.5,
				ease: 'power2.inOut',
				pointerEvents: isCartOpen ? 'auto' : 'none',
			});
		},
		{
			dependencies: [isCartOpen],
			scope: drawerRef,
		},
	);

	return (
		<>
			<div
				ref={backdropRef}
				className='pointer-events-none fixed inset-0 z-105 hidden bg-black/40 opacity-0 backdrop-blur-xs lg:block cursor-pointer'
				aria-hidden='true'
				onClick={closeCart}
			/>
			<div
				ref={drawerRef}
				id='cart-drawer'
				// p4 lg:p-7
				className='timeout-opacity pointer-events-none fixed z-110 inset-y-0 right-0 w-full bg-off-white flex flex-col lg:max-w-120'
			>
				<div className='flex justify-between border-b p-4 lg:p-7 border-black/20'>
					<p className='text-lead'>{hardcodedContent.layout.cartDrawer.title}</p>
					<MenuButton onClick={closeCart} isOpen={true} isBlank={false} />
				</div>
				<div className='flex-1 overflow-y-auto p-4 lg:p-7'>
					{hasHydrated && items.length === 0 && (
						<p className='text-body py-4'>{hardcodedContent.layout.cartDrawer.emptyMessage}</p>
					)}
					{hasHydrated && (
						<ul className='flex flex-col gap-2'>
							{items.map((item) => (
								<CartItem
									key={item.wineId}
									item={item}
									onDecrease={decreaseQuantity}
									onIncrease={increaseQuantity}
								/>
							))}
						</ul>
					)}
				</div>
				<div className='flex flex-col gap-6 p-4 lg:p-7 border-t border-black/20'>
					<div className='flex justify-between'>
						<p className='text-lead'>{hardcodedContent.layout.cartDrawer.total}</p>
						<p className='text-lead'>{formatPrice(hasHydrated ? total : 0)}</p>
					</div>
					<Button
						variant='dark'
						className='w-full'
						disabled={!hasHydrated || items.length === 0}
					>
						{hardcodedContent.layout.cartDrawer.checkout}
					</Button>
				</div>
			</div>
		</>
	);
};

export default CartDrawer;
