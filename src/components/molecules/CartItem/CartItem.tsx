'use client';

import Image from 'next/image';

import { formatPrice } from '@/src/libs/utils';
import { urlFor } from '@/src/sanity/lib/image';
import type { CartItem as CartItemData } from '@/src/stores/cartStore';

import Controls from './Controls';

type CartItemProps = {
	item: CartItemData;
	onDecrease: (wineId: string) => void;
	onIncrease: (wineId: string) => void;
};

const CartItem = ({ item, onDecrease, onIncrease }: CartItemProps) => (
	<li className='flex gap-4 py-4 items-center'>
		<div className='relative h-34 shrink-0 aspect-2/3'>
			{item.image && (
				<Image
					src={urlFor(item.image).url()}
					alt={item.name}
					fill
					className='object-contain'
				/>
			)}
		</div>
		<div className='flex flex-1 flex-row justify-between'>
			<div>
				<p className='text-h5'>
					{item.name} {item.vintage}
				</p>
				<p className='text-body mt-1 text-black-muted'>{formatPrice(item.price)}</p>
			</div>
			<Controls
				quantity={item.quantity}
				onDecrease={() => onDecrease(item.wineId)}
				onIncrease={() => onIncrease(item.wineId)}
			/>
		</div>
	</li>
);

export default CartItem;
