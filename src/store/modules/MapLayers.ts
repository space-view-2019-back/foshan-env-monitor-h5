import { defineStore } from 'pinia'
import MapUtility from '@/utils/MapUtility'
import BaseLayer from 'ol/layer/Base'
import Service from '@/service'
import { toRaw } from 'vue'
import { timeStore } from './time'
import { Layer } from 'ol/layer'
import Bus from '@/utils/eventbus'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
// import { time } from '@/utils/clock'
import { commonStore } from './common'
import CommonUtil from '@/utils/common'
// import MapToGIF from '@/utils/gif/MapToGIF'
import { waterStore } from './water'
import { wmsHost as host } from '@/service/request/config'

interface Layers {
	// isShp: boolean
	// isRelative: boolean
	mapType: number
	currentAirNode?: LayerNode
	keyObjectLayers: LayerNode[]
	waterLayers: LayerNode[]
	regionLayers: LayerNode[]
	//water
	funcLayers: LayerNode[]
	// regionLayer?: VectorLayer<VectorSource>
	// sarroundingRegionLayer?: Layer
	isPicLayerChecked: boolean
	generateGIF: boolean
	is3d: boolean
	showContour: boolean
}

// const host = '/api/sdss/gis/wms?'
let token = ''
const clockStore = timeStore()
const storeCommon = commonStore()
const water = waterStore()
const KeyObjectLayers: LayerNode[] = [
	{
		id: 0,
		key: 'ParkArea',
		name: '工业园区',
		active: false,
		disabled: true,
	},
	{
		id: 1,
		key: 'CIA',
		name: '影像注记',
		active: false,
	},
	{
		id: 2,
		key: 'WindField',
		name: '气象风场',
		active: false,
		// disabled: true,
	},
]

const WaterLayers: LayerNode[] = [
	{
		id: 0,
		key: 'COD',
		name: 'COD',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_COD_color/tiles/{z}/{x}/{y}.png',
		active: false,
		layerType: 0,
	},
	{
		id: 1,
		key: 'Chl',
		name: 'Chl',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_Chlorophyll_a_color/tiles/{z}/{x}/{y}.png',
		// url: '/FOSHAN_WATER',
		// layerName: 'FOSHAN_WATER:nanhai_sentinel2_20210119_L2A_extend_Chlorophyll_a_color',
		active: false,
		layerType: 0,
	},
	{
		id: 2,
		key: 'DO',
		name: 'DO',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_DO_color/tiles/{z}/{x}/{y}.png',
		active: false,
		layerType: 0,
	},
	{
		id: 3,
		key: 'NH3',
		name: 'NH3',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_NH3_color/tiles/{z}/{x}/{y}.png',
		active: true,
		layerType: 0,
	},
	{
		id: 4,
		key: 'TN',
		name: 'TN',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_TN_color/tiles/{z}/{x}/{y}.png',
		active: false,
		layerType: 0,
	},
	{
		id: 5,
		key: 'TP',
		name: 'TP',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_TP_color/tiles/{z}/{x}/{y}.png',
		active: false,
		layerType: 0,
	},
	{
		id: 6,
		key: 'Turbidity',
		name: 'Turbidity',
		url: 'https://tiles.qxsjcloud.com/services/nanhai_sentinel2_20210119_L2A_extend_Turbidity_color/tiles/{z}/{x}/{y}.png',
		active: false,
		layerType: 0,
	},
]
const FuncLayers: LayerNode[] = [
	{
		id: 0,
		key: 'waterHotMap',
		name: '水质热力图',
		active: false,
		disabled: true,
	},
	{
		id: 1,
		key: 'CIA',
		name: '影像注记',
		active: false,
	},
	{
		id: 2,
		key: 'region',
		name: '街镇区划',
		active: false,
		disabled: true,
	},
]

const RegionLayers: LayerNode[] = [
	{
		id: 0,
		key: 'fsregion',
		name: '佛山市',
		active: false,
	},
	{
		id: 1,
		key: 'nanhaiqu',
		name: '南海区',
		layer: null,
		active: true,
	},
	{
		id: 2,
		key: 'lishuizhen',
		name: '里水镇',
		layer: null,
		active: false,
	},
]

export const layersFromLocal = ['2022-04-08', '2022-04-09']
export const MapLayersStore = defineStore('mapLayer', {
	state: (): Layers => {
		return {
			// isRelative: true,
			mapType: 0, //0：相对值  1：绝对值  2：热点网格
			// isShp: true,
			keyObjectLayers: KeyObjectLayers,
			waterLayers: WaterLayers,
			regionLayers: RegionLayers,
			funcLayers: FuncLayers,
			currentAirNode: WaterLayers[0],
			isPicLayerChecked: false,
			generateGIF: false,
			is3d: false,
			showContour: false,
		}
	},
	getters: {},
	actions: {
		initLayer() {
			WaterLayers.forEach((e) => {
				if (e.url?.includes('FOSHAN_WATER')) {
					e.layer = MapUtility.instance().addWmsLayer({
						host: e.url,
						styles: e.layerName,
						layerName: e.layerName!,
						index: 1,
					})
				} else {
					e.layer = MapUtility.instance().addXyzLayer(e.url!, 1)
				}
				e.layer.set('name', e.name)
				e.layer.setVisible(false)
				if (e.active) {
					e.layer.setVisible(true)
				}
			})
		},
		async initShade() {
			const activeRegion = this.regionLayers.find((e) => e.active)
			await MapUtility.instance().addShadeByName(activeRegion!.key)
		},
		async swithShadeLayer(node: LayerNode) {
			if (node.active) {
				// 删除蒙版
				MapUtility.instance().removeLayersByName('shade')
				node.active = false
				return
			}
			node.active = !node.active
			this.regionLayers.forEach((e) => {
				if (e.id !== node.id) {
					e.active = false
				}
			})
			await MapUtility.instance().addShadeByName(node.key)
		},
		switchLayer(node: LayerNode) {
			if (!node.layer) return
			if (node.active) {
				node.layer.setVisible(false)
				node.active = false
			} else {
				node.layer.setVisible(true)
				node.active = true
			}

			this.waterLayers.forEach((item) => {
				if (item.active && item.layer && item.id !== node.id) {
					item.active = false
					item.layer.setVisible(false)
				}
			})
		},

		/**
		 *
		 * @param layers
		 * @param key
		 * @param time
		 * @returns
		 */
		async SelectLayer(layers: LayerNode[], key: string) {
			for (let i = 0; i < layers.length; i++) {
				let lyer = layers[i]
				if (lyer.key === key) {
					//当前没有加载图层时，或者有不同请求时间时，重新获取图层
					let lastLayer: any
					if (lyer.layer) {
						lastLayer = toRaw(lyer.layer)
						// MapUtility.instance().MapControl?.removeLayer(toRaw(lyer.layer))
						// lyer.layer.setVisible(false)
					}
					// const config: any = this.ConstructRequestConfig(lyer)
					let success = true
					// await Service.post(config).then((res) => {
					// try {
					// const info = res.data.info
					// const options = this.ConstructOptions(lyer.layerType!, info)
					const options = this.getOptions(lyer)

					lyer.layer = MapUtility.instance().addWmsLayer(options!)
					// lyer.collectTime = new Date(info.time)
					// if (!clockStore.isPlay && this.mapType < 2) {
					// 	Bus.$emit('setCurrentTime', lyer.collectTime.getTime())
					// 	clockStore.setRefreshTime({
					// 		time: lyer.collectTime.getTime(),
					// 		index: clockStore.refreshTime.index + 1,
					// 	})
					// 	if (
					// 		lyer.collectTime.getTime() > clockStore.timeLine.end ||
					// 		lyer.collectTime.getTime() < clockStore.timeLine.start
					// 	) {
					// 		const ds = new Date(lyer.collectTime)
					// 		ds.setHours(ds.getHours() - 24)
					// 		const de = new Date(lyer.collectTime)
					// 		de.setHours(de.getHours() + 6)
					// 		const param: number[] = []
					// 		param.push(ds.getTime())
					// 		param.push(de.getTime())
					// 		Bus.$emit('setStartTime', param)
					// 	}
					// }
					// MapUtility.instance().updateStyle(lyer.key, CommonUtil.DateTimeFormat(lyer.collectTime))
					lyer.inputTime = clockStore.currentDateTime
					lyer.layerName = options!.layerName
					if (lastLayer) {
						setTimeout(() => {
							MapUtility.instance().MapControl?.removeLayer(lastLayer!)
						}, 250)
					}

					// if (this.generateGIF && clockStore.isPlay) {
					// 	if (!MapUtility.instance().MapToGIF) {
					// 		MapUtility.instance().MapToGIF = new MapToGIF(MapUtility.instance().MapControl!)
					// 	}
					// 	MapUtility.instance().MapToGIF?.CaptureMap()
					// }
					// } catch {
					// 	// 没有找到数据时返回false，界面发出相应警告
					// 	window.$message.warning('没有找到相应的图层信息，请尝试选择其它时间！')
					// 	success = false
					// }
					// })
					if (!success) {
						this.currentAirNode!.active = true
						if (this.currentAirNode?.layer) {
							this.currentAirNode!.layer?.setVisible(true)
						}
						return
					}
					lyer.active = true
					this.currentAirNode = lyer
				} else {
					if (lyer.layer) {
						if (lyer.layer.setVisible != undefined) {
							lyer.layer.setVisible(false)
						} else {
							lyer.layer.show = false
						}
						lyer.active = false
					}
				}
			}
		},
		HideLayer(layers: LayerNode[], key: string): boolean {
			for (let i = 0; i < layers.length; i++) {
				const element = layers[i]
				if (element.key == key && element.active) {
					element.active = !element.active
					if (this.is3d) {
						element.layer.show = element.active
					} else {
						element.layer.setVisible(element.active)
					}
					return true
				}
			}
			return false
		},
		getOptions(lyer: LayerNode) {
			const prefix = 'w440600:'
			switch (lyer.layerType) {
				case 0:
					if (this.mapType == 2) {
						return {
							host: '',
							layerName: '',
						}
					} else {
						const layername = prefix + 'H_440600_' + this.getCurrentTime_UTC() + '_' + lyer.key
						return {
							host,
							styles: layername,
							layerName: layername,
							index: 3,
						}
					}
					break
				case 1:
					if (layersFromLocal.indexOf(water.searchTime) > -1) {
						return {
							host: 'http://116.205.233.38:8080/geoserver/foshan/wms',
							layerName: 'foshan:' + water.searchTime + '_' + lyer.key,
							styles: '',
							index: 2,
						}
					}

					const date = new Date(water.searchTime)
					const layername =
						prefix +
						date.getFullYear() +
						CommonUtil.ZeroDecimal(date.getMonth() + 1) +
						'_' +
						lyer.key
					return {
						host,
						styles: layername,
						layerName: layername,
						index: 2,
					}
				default:
					break
			}
		},
		ConstructRequestConfig(lyer: LayerNode) {
			switch (lyer.layerType) {
				case 0:
					if (this.mapType == 2) {
						return {
							url: '/atmosphere/atmosphereSumGrid',
							data: {
								paramType: lyer.key,
								startTime: CommonUtil.DateTimeFormat(clockStore.currentDateTime),
							},
						}
					} else {
						return {
							url: '/atmosphere/atmosphereData',
							data: {
								// isRelative: this.isRelative,
								isRelative: this.mapType == 0,
								paramType: lyer.key,
								startTime: CommonUtil.DateTimeFormat(clockStore.currentDateTime),
							},
						}
					}
					break
				case 1:
					return {
						url: '/waterRequest/waterTiffLayer',
						data: {
							paramType: lyer.key,
							time: '2022-08-01',
							// clockStore.currentDateTime.getFullYear().toString() +
							// '-' +
							// this.ZeroDecimal(clockStore.currentDateTime.getMonth() + 1) +
							// '-' +
							// this.ZeroDecimal(clockStore.currentDateTime.getDate()),
						},
					}
				default:
					break
			}
		},
		ConstructOptions(lyerType: number, info: any): AddLayerOptions {
			if (this.mapType < 2) {
				token = info.token
			}
			if (lyerType == 0) {
				const isHotplace = this.mapType == 2
				return {
					host,
					layerName: isHotplace ? info.tcmc : info.layer,
					styles: isHotplace ? '' : info.style,
					tk: isHotplace ? token : info.token,
					layerType: lyerType,
				}
			} else {
				let layerName = ''
				let styles = ''
				if (this.mapType == 0) {
					// layerName = storeCommon.isShp ? info.relativeShp.layer : info.relativeTiff.layer
					// styles = storeCommon.isShp ? info.relativeShp.style : info.relativeTiff.style
					layerName = storeCommon.isShp
						? info.section.relativeShp.layer
						: info.water.relativeTiff.layer
					styles = storeCommon.isShp
						? info.section.relativeShp.style
						: info.water.relativeTiff.style
				} else {
					// layerName = storeCommon.isShp ? info.shp.layer : info.tiff.layer
					// styles = storeCommon.isShp ? info.shp.style : info.tiff.style
					layerName = storeCommon.isShp
						? info.section.absoluteShp.layer
						: info.water.absoluteTiff.layer
					styles = storeCommon.isShp
						? info.section.absoluteShp.style
						: info.water.absoluteTiff.style
				}
				return {
					host,
					layerName,
					styles,
					tk: info.token,
					layerType: lyerType,
				}
			}
		},
		async CheckLayer(layers: LayerNode[], key: string, checked: boolean) {
			for (let i = 0; i < layers.length; i++) {
				if (layers[i].key === key) {
					if (key === 'WindField') {
						if (!checked) {
							if (this.is3d) {
								layers[i].layer.removeLayer()
							} else {
								MapUtility.instance().MapControl?.removeLayer(toRaw(layers[i].layer))
							}
							layers[i].layer = null
						} else {
							layers[i].layer = await MapUtility.instance().loadWindLayer(this.getCurrentTime_UTC())
						}
						return
					}
					if (!layers[i].layer) {
						if (key === 'WindField') {
							layers[i].layer = await MapUtility.instance().loadWindLayer(this.getCurrentTime_UTC())
						} else if (key === 'CIA') {
							layers[i].layer = MapUtility.instance().addAmap_Cia_Roadnet()
						} else if (key === 'ParkArea') {
							layers[i].layer = await MapUtility.instance().addParkArea()
						}
					}
					layers[i].layer?.setVisible(checked)
				}
			}
		},
		// 赋排序值
		setAirLayers(options: string[]) {
			this.waterLayers = options.map((item, index) => {
				let currentLayer: any
				this.waterLayers.some((Layer) => {
					if (Layer.key === item) {
						currentLayer = { ...Layer, odr: index }
					}
					return Layer.key === item
				})
				return currentLayer
			})
		},
		getCurrentTime_UTC() {
			const year = clockStore.currentDateTime.getUTCFullYear().toString()
			const month = CommonUtil.ZeroDecimal(clockStore.currentDateTime.getUTCMonth() + 1)
			const date = CommonUtil.ZeroDecimal(clockStore.currentDateTime.getUTCDate())
			const hour = CommonUtil.ZeroDecimal(clockStore.currentDateTime.getUTCHours())
			return year + month + date + 'T' + hour
		},
	},
})
