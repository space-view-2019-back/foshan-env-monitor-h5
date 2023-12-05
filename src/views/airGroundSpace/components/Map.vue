<template>
	<div class="map-box">
		<div id="map" class="box"></div>
		<div id="layer-tip-div" v-show="layerTipVisibility">
			<div class="pop">
				<div class="content" v-show="popContentVisible">
					<span>所属范围：{{ changedRangeInfo.street }}</span>
					<!-- <span
						>变化描述：从<span class="span-from-to">{{ changedRangeInfo.from }}</span
						>到<span class="span-from-to">{{ changedRangeInfo.to }}</span></span
					> -->
					<span>变化类型：{{ changedRangeInfo.type }}</span>
					<span>变化面积：{{ changedRangeInfo.area }}</span>
					<!-- <span>时间范围：{{ changedRangeInfo.timeRange }}</span> -->
				</div>
				<div class="close" @click="layerTipVisibility = false">×</div>
				<div class="loading" v-show="!popContentVisible">加载中……</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import 'ol/ol.css'
import MapUtility from '@/utils/MapUtility'
import Bus from '@/utils/eventbus'
import { MapLayersStore } from '@/store/modules/MapLayers'
import { reactive } from 'vue'
import { timeList } from '../hooks/const'

const layersStore = MapLayersStore()

const popContentVisible = ref(true)

let changedRangeInfo = reactive({
	street: '',
	from: '',
	to: '',
	timeRange: '',
	area: '',
	type: '',
})

async function initMap() {
	await MapUtility.instance().InitMap('map')
	await MapUtility.instance().addShade()

	MapUtility.instance().MapControl

	Bus.$emit('loadSelect')
	Bus.$emit('selectHistory', timeList[timeList.length - 1].label)

	MapUtility.instance().MapControl?.on('moveend', (e) => {
		const zoom = e.map.getView().getZoom()!
		if (zoom < 11.6) {
			Bus.$emit('setPVCeilingStrokeWidth', 0.5)
		} else if (zoom >= 11.6 && zoom < 14.4) {
			Bus.$emit('setPVCeilingStrokeWidth', 0.8)
		} else if (zoom >= 14.4 && zoom < 16.2) {
			Bus.$emit('setPVCeilingStrokeWidth', 1.2)
		} else if (zoom >= 16.2) {
			Bus.$emit('setPVCeilingStrokeWidth', 1.8)
		}
	})
}

const layerTipVisibility = ref(false)

onMounted(initMap)
onUnmounted(() => {
	layersStore.$reset()
})
</script>

<style lang="scss" scoped>
#map {
	height: 100vh;
	width: 100vw;
	background-color: rgb(0, 25, 46);
}

.layer-tip {
	max-width: 300px;
	height: 50%;
	background-color: rgb(42, 42, 42);
	color: white;
	padding: 15px;
	border-radius: 10px;
	font-size: 16px;

	div {
		display: flex;
		flex-direction: row-reverse;
	}

	// position: absolute;
	// right: 10px;
	// bottom: 10px;
	z-index: 9999;
}
#layer-tip-div {
	display: flex;
}
.loading {
	margin: auto;
}
.pop {
	color: rgba(255, 255, 255, 0.626);
	// width: 258px;
	// height: 180px;
	background-image: url('@/assets/images/pop.png');
	background-size: 100% 100%;
	position: relative;
	display: flex;
	.content {
		display: flex;
		flex-direction: column;
		margin: 22.5px;
		margin-top: 16px;
		span {
			margin-top: 9px;
		}
		.span-from-to {
			margin: 0 5px;
			color: rgb(255, 255, 255);
			font-style: italic;
		}
	}
	.close {
		position: absolute;
		right: 0;
		top: 0;
		:hover {
			color: yellow;
			cursor: 'hand';
		}
		width: 25px;
		text-align: center;
	}
	.close:hover {
		color: yellow;
		cursor: pointer;
	}
}
</style>
