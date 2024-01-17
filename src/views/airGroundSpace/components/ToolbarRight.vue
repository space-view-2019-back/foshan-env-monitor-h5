<template>
	<div class="tool-bar">
		<div class="region tool-bar-item">
			<FunctionBox>
				<div class="switch">
					<SystemCheckBox
						v-for="item in store.pointLayers"
						:key="item.name"
						:active="item.active"
						@click="changePointLayer(item)"
						>{{ item.name }}</SystemCheckBox
					>
				</div>
			</FunctionBox>
		</div>
		<div class="date-select">
			<Select :options="waterLayerOptions" :value="currentTime" @change="changeDate">
				水质日期
			</Select>
		</div>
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
	</div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import Button from '@/components/Button.vue'
import FunctionBox from '@/components/FunctionBox.vue'
import { MapLayersStore } from '@/store/modules/MapLayers'
import Select from '@/components/Select.vue'
import SystemCheckBox from '@/components/SystemCheckBox.vue'
import { buoyDataList } from '@/api/waterEnv/index'
import MapUtility from '@/utils/MapUtility'
import markerIconUrl from '@/assets/imagesWater/buoy0.png'
import threadUtil from '@/utils/threadUtil'
import eventbus from '@/utils/eventbus'

const store = MapLayersStore()

// 水质可选列表
const waterLayerOptions = computed(() => {
	return Object.keys(store.waterLayersMap).map((item) => {
		return { label: formatDate(item), value: item }
	})
})

// formatDate
const formatDate = (date: string) => {
	return `${date.slice(0, 4)}年${date.slice(4, 6)}月${date.slice(6, 8)}日`
}

const currentTime = computed(() => store.defaultWaterTime)
const changeDate = (value: string) => {
	store.changeWaterTime(value)
}

const waterLayers = computed(() => {
	return store.waterLayersMap[store.defaultWaterTime]
})

const switchLayer = (node: LayerNode) => {
	store.switchLayer(node)
}

// 记录浮标数据
const isBuoyOpen = ref(false)
const changePointLayer = async (node: LayerNode) => {
	if (node.active) {
		MapUtility.instance().clearBuoLabels()
		node.active = false
		isBuoyOpen.value = false
	} else {
		const points = await getBuoyData()
		if (points) {
			MapUtility.instance().addBuoLabels(points, {
				layerName: '浮标',
				markerIcon: markerIconUrl,
			})
			node.active = true
			isBuoyOpen.value = true
			// 缩放至浮标
			MapUtility.instance().zoomToPoints(points.map((e) => [e.x, e.y]))
		}
		// 开启自动监测
		updateBuoyData()
	}
	// setTimeout(() => {
	// 	console.log(MapUtility.instance().MapControl?.getLayers())
	// }, 2000)
}

const getBuoyData = async () => {
	const res = await buoyDataList({
		current: 1,
		pages: 10,
	})
	if (res.data?.success) {
		const points = (res.data.info.records || []).map((e) => {
			return {
				x: e.longitude,
				y: e.latitude,
				name: '',
			}
		})
		return points
	}
}

const updateBuoyData = async () => {
	while (true) {
		if (!isBuoyOpen.value) {
			break
		}
		await threadUtil.sleep(1000 * 60)
		const points = await getBuoyData()
		if (points && isBuoyOpen.value) {
			MapUtility.instance().addBuoLabels(points, {
				layerName: '浮标',
				markerIcon: markerIconUrl,
			})
		}
	}
}

onMounted(() => {
	eventbus.$on('changeTime', (value: string) => {
		if (
			value === 'lishui' &&
			!['20230725', '20231225'].includes(currentTime.value) &&
			store.waterLayersMap['20230725']
		) {
			changeDate('20230725')
		} else if (
			value === 'no_lishui' &&
			!['20210119', '20220404', '20231016'].includes(currentTime.value) &&
			store.waterLayersMap['20210119']
		) {
			changeDate('20210119')
		}
	})
})
onBeforeUnmount(() => {
	eventbus.$off('changeTime')
})
</script>

<style lang="scss" scoped>
.tool-bar {
	position: absolute;
	top: 110px;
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
	:deep(.NSelect) {
		color: #00e6ff;
		transform: scale(0.9);
	}
}
.region {
	width: 100%;
	height: 48px;
	padding-top: 5px;
	font-size: 12px;
	.switch {
		padding: 0 5px;
		.check-box {
			margin-top: 5px;
			.check {
				margin-right: 5px;
			}
			::v-deep(.text) {
				text-align: center;
			}
		}

		::v-deep(.n-checkbox-box-wrapper) {
			width: 16px;
			height: 14px;
			.n-checkbox-box {
				width: 14px;
				height: 14px;
				border-radius: 3px;
			}
		}
		::v-deep(.n-checkbox__label) {
			flex: 1;
			display: inline-block;
			text-align: center;
			padding: 0 !important;
			height: 14px;
			line-height: 14px;
		}
	}
	span {
		margin-left: 5px;
	}
}
.tool-bar-item {
	margin-bottom: 13px;
	width: 100%;
	.function-box {
		background-image: url(@/assets/images/atmosphereParams.png);
		:deep(.content) {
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
	margin-top: 2px;
}
.date-select {
	padding-left: 8px;
}
</style>
