<template>
    <button class="small-button-box" @click="handleClick">
        <span class="confirm-btn"><slot></slot></span>
    </button>
</template>
  
<script>
    export default {
        name: 'TheSmallButton',
        props: {
			to: { // For navigation
				type: String,
				default: null,
			},
			buttonStyle: {
				type: Object,
				default: () => ( {} ), // Default empty style object
			},
        },
        methods: {
        handleClick() {
            if ( this.to ) {
            this.$router.push( this.to ); // Navigate if 'to' prop is provided
            }
            this.$emit( 'click' ); // Emit a click event
        },
    },
};
</script>