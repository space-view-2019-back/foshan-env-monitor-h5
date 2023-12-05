<template>
	<div class="air-ground-space">
		<Header :title="title" index="AQI" value="16" />
		<Map />
		<CurrentWeather hideRouter />
		<MonthBar v-show="ecology.showImage" :data="data" class="month-bar" />
		<Foot />

		<EditModal />
		<SelectDateSwipe />
		<!-- <SearchVue /> -->

		<PictureDialogVue />
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Header from '@/components/header.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import MonthBar from '@/components/MonthBar.vue'
import Foot from './components/foot.vue'
import EditModal from './components/EditModal.vue'
import { ecologyStore } from '@/store/modules/ecology'
import Map from './components/Map.vue'
import SelectDateSwipe from './components/SelectDateSwipe.vue'
import PictureDialogVue from './components/PictureDialog.vue'
import { timeList } from './hooks/const'

const title = '空天地智能监测技术赋能城市水体生态治理场景示范'
const ecology = ecologyStore()
const data = ref()
onMounted(() => {
	data.value = timeList
})
</script>

<style lang="scss" scoped>
.air-ground-space {
	height: 100vh;
	background-color: #000;
	::v-deep(.month-bar) {
		bottom: 80px;
		.item {
			width: 200px !important;
		}
		.end {
			width: 16px !important;
		}
	}
	::v-deep(.header) {
		height: 148px;
		line-height: 68px;
		font-size: 24px;
	}
}

.mask-top {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 60px;
	background: url(@/assets/images/mask-top.png);
	background-size: 100% 100%;
}
.mask-right {
	position: absolute;
	top: 0;
	right: 0;
	width: 145px;
	height: 100%;
	background: url(@/assets/images/mask-right.png);
	background-size: 100% 100%;
}
.mask-bottom {
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 44px;
	background: url(@/assets/images/mask-bottom.png);
	background-size: 100% 100%;
}
.mask-left {
	position: absolute;
	top: 0;
	left: 0;
	width: 430px;
	height: 100%;
	background: url(@/assets/images/mask-left.png);
	background-size: 100% 100%;
	transition: all 0.5s;
}

.close {
	.mask-left {
		width: 320px;
	}
}
</style>
