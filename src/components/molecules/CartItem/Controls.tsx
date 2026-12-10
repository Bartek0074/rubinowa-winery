import { IconMinus, IconPlus } from '@tabler/icons-react';

import { ButtonIcon } from '@/src/components/atoms';

type ControlsProps = {
	quantity: number;
	onDecrease: () => void;
	onIncrease: () => void;
};

const Controls = ({ quantity, onDecrease, onIncrease }: ControlsProps) => (
	<div className='flex items-center'>
		<ButtonIcon
			variant='outline'
			icon={IconMinus}
			className='!size-8 border-r-0 [&_svg]:size-3'
			onClick={onDecrease}
			aria-label='Zmniejsz ilość'
		/>
		<span className='flex size-8 items-center justify-center border border-r-0 text-small'>
			{quantity}
		</span>
		<ButtonIcon
			variant='outline'
			icon={IconPlus}
			className='!size-8 [&_svg]:size-3'
			onClick={onIncrease}
			aria-label='Zwiększ ilość'
		/>
	</div>
);

export default Controls;
