'use client';

import { useEffect, useRef } from 'react';

import { urlFor } from '@/src/sanity/lib/image';

import Image from 'next/image';

import gsap from 'gsap';

import { useGSAP } from '@gsap/react';

import { IconMinus, IconPlus } from '@tabler/icons-react';

import { Button, ButtonIcon } from '@/src/components/atoms';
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
		removeItem,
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
				className='timeout-opacity pointer-events-none fixed z-110 inset-y-0 right-0 w-full bg-off-white p-4 flex flex-col lg:max-w-120 lg:p-7'
			>
				<div className='flex justify-between mb-6 border-b pb-6 border-black/20'>
					<p className='text-lead'>{hardcodedContent.layout.cartDrawer.title}</p>
					<MenuButton onClick={closeCart} isOpen={true} isBlank={false} />
				</div>
				<div className='flex-1 overflow-y-auto'>
					{hasHydrated && items.length === 0 && (
						<p className='text-small py-4'>{hardcodedContent.layout.cartDrawer.emptyMessage}</p>
					)}
					{hasHydrated && (
						<ul className='flex flex-col'>
							{items.map((item) => (
								<li
									key={item.wineId}
									className='flex gap-4 py-4'
								>
									<div className='relative w-20 shrink-0 aspect-3/4'>
										{item.image && (
											<Image
												src={urlFor(item.image).url()}
												alt={item.name}
												fill
												className='object-contain'
											/>
										)}
									</div>
									<div className='flex flex-1 flex-col justify-between'>
										<div>
											<p className='text-h4'>
												{item.name} {item.vintage}
											</p>
											<p className='text-small mt-1'>{formatPrice(item.price)}</p>
										</div>
										<div className='flex items-center justify-between'>
											<div className='flex items-center'>
												<ButtonIcon
													variant='outline'
													icon={IconMinus}
													className='border-r-0'
													onClick={() => decreaseQuantity(item.wineId)}
													aria-label='Zmniejsz ilość'
												/>
												<span className='flex size-12 items-center justify-center border border-r-0 text-small'>
													{item.quantity}
												</span>
												<ButtonIcon
													variant='outline'
													icon={IconPlus}
													onClick={() => increaseQuantity(item.wineId)}
													aria-label='Zwiększ ilość'
												/>
											</div>
											<button
												type='button'
												className='text-small underline cursor-pointer hover:opacity-70 transition-opacity ease-editorial'
												onClick={() => removeItem(item.wineId)}
											>
												{hardcodedContent.layout.cartDrawer.removeItem}
											</button>
										</div>
									</div>
								</li>
							))}
						</ul>
					)}
				</div>
				<div className='flex flex-col gap-3 pt-4 border-t border-black/20'>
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
