<template>
	<transition name="fade">
		<div v-if="visible" class="popup-success">
			<span class="popup-icon">
				<i class="fas fa-check-circle"></i>
			</span>
			<span>{{ message }}</span>
		</div>
	</transition>
</template>
  
<script>
export default {
	name: "ThePopUp",
	props: {
		message: {
			type: String,
			required: true
		},
		duration: {
			type: Number,
			default: 3000 // milliseconds
		}
	},
	data() {
		return {
			visible: false
		};
	},
	mounted() {
		this.visible = true;
		setTimeout( () => {
			this.visible = false;
		}, this.duration );
	}
};
</script>