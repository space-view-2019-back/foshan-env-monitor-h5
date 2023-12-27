<template>
	<div class="tool-bar">
		<div class="atmosphereParams">
			<FunctionBox align="center" title="水质参数" type="atmosphere">
				<Button
					v-for="node in airLayers"
					:active="node.active"
					:disabled="node.disabled"
					:key="node.id"
					@click="switchLayer(node)"
					>{{ node.name }}</Button
				>
			</FunctionBox>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import Button from '@/components/Button.vue'
import FunctionBox from '@/components/FunctionBox.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'

const store = MapLayersStore()

const airLayers = computed(() => store.airLayers)

const switchLayer = (node: LayerNode) => {
	store.switchLayer(node)
}
</script>

<style lang="scss" scoped>
.tool-bar {
	position: absolute;
	top: 85px;
	right: 25px;
	width: 105px;
	height: calc(100% - 160px);
	overflow-y: auto;
	overflow-x: hidden;
	z-index: 1;
	user-select: none;
	&::-webkit-scrollbar {
		width: 0;
		height: 10px;
	}

	&::-webkit-scrollbar-thumb {
		border-radius: 10px;
	}
}

.atmosphereParams {
	margin-top: 13px;
	width: 100%;
	height: 341px;
	.function-box {
		background-image: url(@/assets/images/atmosphereParams.png);
		::v-deep .content {
			padding-top: 0px;
			button {
				margin-bottom: 10px;
				font-size: 12px;
			}
		}
	}
}
</style>
