import clsx from 'clsx';

import { WineCard, Carousel } from '@/src/components/molecules';

import type { WineMatch } from '@/src/libs/types';

type Props = {
	wineMatches: WineMatch[];
	className?: string;
};

const WinesSection = ({ wineMatches, className }: Props) => {
	const wines = wineMatches.flatMap(({ supabase, sanity }) =>
		sanity ? [{ supabase, sanity }] : [],
	);

	return (
		<section
			className={clsx(
				'flex flex-col flex-1 w-full px-base xs:px-0 xl:px-base',
				className,
			)}
		>
			<Carousel
				className='xl:hidden'
				childClassName='min-w-0 flex-[0_0_99.5%] xs:flex-[0_0_27.5rem] sm:flex-[0_0_25rem]'
				items={wines.map(({ supabase, sanity }, index) => (
					<div key={`${sanity.name}-${sanity.vintage}-${index}-carousel`}>
						<WineCard
							name={sanity.name}
							vintage={sanity.vintage}
							id={supabase.id}
							slug={sanity.slug}
							price={supabase.price}
							volume={sanity.volume}
							img={sanity.image}
							alt={sanity.image.alt}
						/>
					</div>
				))}
			/>
			<div className='hidden xl:grid grid-cols-1 gap-8 lg:gap-12 md:grid-cols-3'>
				{wines.map(({ supabase, sanity }, index) => (
					<WineCard
						key={`${sanity.name}-${sanity.vintage}-${index}`}
						name={sanity.name}
						vintage={sanity.vintage}
						id={supabase.id}
						slug={sanity.slug}
						price={supabase.price}
						volume={sanity.volume}
						img={sanity.image}
						alt={sanity.image.alt}
					/>
				))}
			</div>
		</section>
	);
};

export default WinesSection;
