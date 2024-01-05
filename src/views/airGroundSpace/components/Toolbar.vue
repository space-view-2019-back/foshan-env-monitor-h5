<template>
	<div class="tool-bar">
		<div class="atmosphereParams tool-bar-item">
			<FunctionBox align="center" title="水质参数" type="atmosphere">
				<Button
					v-for="node in waterLayers"
					:active="node.active"
					:key="node.id"
					@click="switchLayer(node)"
					>{{ node.name }}</Button
				>
			</FunctionBox>
		</div>
		<div class="shadeLayers tool-bar-item">
			<FunctionBox align="center" type="atmosphere">
				<Button
					v-for="node in regionLayers"
					:active="node.active"
					:key="node.id"
					@click="swithShadeLayer(node)"
					>{{ node.name }}</Button
				>
			</FunctionBox>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Button from '@/components/Button.vue'
import FunctionBox from '@/components/FunctionBox.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'

const store = MapLayersStore()

const waterLayers = computed(() => store.waterLayers)
const regionLayers = computed(() => store.regionLayers)

const switchLayer = (node: LayerNode) => {
	store.switchLayer(node)
}

const swithShadeLayer = (node: LayerNode) => {
	store.swithShadeLayer(node)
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
.tool-bar-item {
	margin-top: 13px;
	width: 100%;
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

.atmosphereParams {
	height: 341px;
}
.shadeLayers {
	height: 146px;
	.function-box {
		background-image: url(@/assets/images/atmosphere-small.png);
	}
}
</style>
