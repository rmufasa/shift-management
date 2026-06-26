<template>
    <div id="TABLE_COMPONENT">
        <span id="TITLE" class="Josefin Sans text">Horário</span>

        <!-- Weekday Labels -->
        <div id="WEEKDAYS">
            <span class="weekday text">Hours\Weekday</span>
            <span class="weekday text">Mon</span>
            <span class="weekday text">Tue</span>
            <span class="weekday text">Wed</span>
            <span class="weekday text">Thu</span>
            <span class="weekday text">Fri</span>
        </div>
        <div id="SCHEDULE">
            <!-- Hours Column -->
            <div id="HOURS">
                <template v-for="hour in hours" :key="hour">
                    <span class="hour text">{{ hour }}</span>
                </template>
			</div>
			<div id="GRID">
				<div v-for="( day, dayIndex ) in weekdays" :key="dayIndex" class="day">
					<!-- Lines -->
					<div v-for="( hour, hourIndex ) in hours" :key="hourIndex" class="line"></div>

					<!-- Occupied Blocks -->
					<div v-for="( block, index ) in getOccupiedBlocks( day )" :key="index">
						<div
							v-for="( shift, i ) in block.shifts"
							class="block-time"
							:key="i"
							:style="getBlockStyle( shift, block.course.id, day )"
						>
							<!-- Course Abbreviation and Shift Name -->
							<div class="shift-info">
								{{ block.course.abbreviation }} - {{ shift.name }}
							</div>
                            
                            <!-- Building and Classroom Details -->
							<div class="building-info">
								{{ shift.building.abbreviation }} - {{ shift.classroom.name }}
							</div>
							<span class="percentage-span">{{ ( shift.totalStudentsRegistered / shift.classroom.capacity ) * 100 }}%</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
export default {
    data() {
        return {
            hours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
            weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        };
    },
	props: {
		occupiedBlocks: {
			type: Array,
			default: () => []
		}
	},
    methods: {
        getOccupiedBlocks( day ) {
			return this.occupiedBlocks
				.map(block => {
				const filteredShifts = block.shifts.filter( shift => shift.day === day );
				if ( filteredShifts.length === 0 ) return null;
					return {
						course: block.course,
						shifts: filteredShifts
					};
				})
				.filter( Boolean ); 
        },
		getBlockColor( number ) {
			const camp = number % 6
			const colorMap = {
				0: "#FF9A7F", // light red-orange
				1: "#80D4FF", // light sky blue
				2: "#75DD9F", // light green
				3: "#FFE680", // light yellow
				4: "#D3A8E8", // light purple
				5: "#FFB6D9", // light pink
			};

			return colorMap[camp] || colorMap.default;
		},
		getDarkColor( number) {
			const camp = number % 6;
			const darkColorMap = {
				0: "#C13B0C", // darker red-orange
				1: "#1A75B3", // darker blue
				2: "#1C7A35", // darker green
				3: "#B38600", // darker yellow
				4: "#6C3483", // darker purple
				5: "#C2185B", // darker pink
			};
			return darkColorMap[camp];
		},
		getBlockStyle( shift, blockId, day ) {
			const startIndex = this.hours.indexOf( shift.from ); 
			const endIndex = this.hours.indexOf( shift.to ); 
			const slotHeight = 50;

			const top = startIndex * slotHeight;
			const height = (endIndex - startIndex) * slotHeight;

			// Find overlapping shifts
			const allShifts = this.getOccupiedBlocks( day ).flatMap( b => b.shifts );
			const overlapping = allShifts.filter( s =>
				s.from === shift.from && s.to === shift.to && s.day === day
			);
			const overlapIndex = overlapping.findIndex( s => s === shift );
			const totalOverlaps = overlapping.length;

			const blockWidth = 100 / totalOverlaps;
			const left = blockWidth * overlapIndex;

			const blockColor = this.getBlockColor( blockId );
			const textColor = this.getDarkColor( blockId );

			return {
				top: `${ top }px`,
				height: `${ height }px`,
				left: `${ left }%`,
				width: `${ blockWidth }%`,
				position: "absolute",
				backgroundColor: blockColor,
				color: textColor,
				border: "1px solid #333",
				boxSizing: "border-box",
				overflow: "hidden",
			};
		}
    }
};
</script>