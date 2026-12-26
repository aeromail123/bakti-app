/**
 * 514 kabupaten/kota: kode|nama|provinsi|ibu kota|lintang|bujur|UTC+|ufuk|lintang acuan|bujur acuan.
 * Wilayah: github.com/cahyadsn/wilayah (MIT). Titik acuan dan tingkat ufuk: jadwal SIHAT Kemenag 2026-2027, lihat docs/keputusan-arsitektur.md.
 * Ufuk 0 berarti titik acuan resminya keliru (meleset sekitar 100 km), jadi memakai lokasi sebenarnya.
 */
export const REGENCY_DATA = `11.05|Kabupaten Aceh Barat|Aceh|Meulaboh|4.153|96.131|7|1|4.1588|96.1247
11.12|Kabupaten Aceh Barat Daya|Aceh|Blangpidie|3.739|96.852|7|1|3.7374|96.8342
11.06|Kabupaten Aceh Besar|Aceh|Kota Jantho|5.297|95.611|7|1|5.3008|95.6014
11.14|Kabupaten Aceh Jaya|Aceh|Calang|4.624|95.617|7|1|4.6345|95.5809
11.01|Kabupaten Aceh Selatan|Aceh|Tapak Tuan|3.255|97.174|7|1|3.2580|97.1792
11.10|Kabupaten Aceh Singkil|Aceh||2.271|97.815|7|1|2.2841|97.7877
11.16|Kabupaten Aceh Tamiang|Aceh|Karang Baru|4.301|98.046|7|1|4.2608|98.0606
11.04|Kabupaten Aceh Tengah|Aceh|Takengon|4.622|96.846|7|2|4.6329|96.8427
11.02|Kabupaten Aceh Tenggara|Aceh|Kutacane|3.473|97.819|7|1|3.4848|97.8109
11.03|Kabupaten Aceh Timur|Aceh|Idi Rayeuk|4.933|97.784|7|1|4.9490|97.7728
11.08|Kabupaten Aceh Utara|Aceh|Lhoksukon|5.076|97.303|7|1|5.0418|97.3225
13.06|Kabupaten Agam|Sumatera Barat|Lubuk Basung|-0.315|100.030|7|1|-0.3150|100.0307
53.05|Kabupaten Alor|Nusa Tenggara Timur|Kalabahi|-8.209|124.573|8|1|-8.2173|124.5157
81.71|Kota Ambon|Maluku||-3.694|128.181|9|1|-3.6966|128.1774
12.09|Kabupaten Asahan|Sumatera Utara|Kisaran|2.988|99.613|7|1|2.9786|99.6298
93.04|Kabupaten Asmat|Papua Selatan|Agats|-5.541|138.137|9|1|-5.5318|138.1002
51.03|Kabupaten Badung|Bali|Mangupura|-8.602|115.179|8|1|-8.6021|115.1788
63.11|Kabupaten Balangan|Kalimantan Selatan|Paringin|-2.364|115.471|8|1|-2.3536|115.4683
64.71|Kota Balikpapan|Kalimantan Timur||-1.276|116.828|8|1|-1.2768|116.8292
11.71|Kota Banda Aceh|Aceh||5.550|95.318|7|1|5.5536|95.3172
18.71|Kota Bandar Lampung|Lampung||-5.430|105.263|7|1|-5.4293|105.2599
32.04|Kabupaten Bandung|Jawa Barat|Soreang|-7.022|107.528|7|2|-7.0206|107.5287
32.73|Kota Bandung|Jawa Barat||-6.911|107.610|7|2|-6.9216|107.6060
32.17|Kabupaten Bandung Barat|Jawa Barat|Ngamprah|-6.865|107.492|7|2|-6.8488|107.5179
72.01|Kabupaten Banggai|Sulawesi Tengah|Luwuk|-0.994|122.789|8|1|-0.9419|122.7907
72.07|Kabupaten Banggai Kepulauan|Sulawesi Tengah|Salakan|-1.312|123.298|8|1|-1.3086|123.2922
72.11|Kabupaten Banggai Laut|Sulawesi Tengah||-1.606|123.496|8|1|-1.5897|123.5014
19.01|Kabupaten Bangka|Kepulauan Bangka Belitung|Sungai Liat|-1.887|106.105|7|1|-1.8812|106.1038
19.05|Kabupaten Bangka Barat|Kepulauan Bangka Belitung|Muntok|-2.059|105.201|7|1|-2.0552|105.1809
19.03|Kabupaten Bangka Selatan|Kepulauan Bangka Belitung|Toboali|-3.020|106.512|7|1|-3.0198|106.5085
19.04|Kabupaten Bangka Tengah|Kepulauan Bangka Belitung|Koba|-2.515|106.416|7|1|-2.4901|106.4091
35.26|Kabupaten Bangkalan|Jawa Timur||-7.046|112.737|7|1|-7.0291|112.7463
51.06|Kabupaten Bangli|Bali||-8.462|115.352|8|1|-8.4631|115.3542
32.79|Kota Banjar|Jawa Barat||-7.362|108.560|7|1|-7.3696|108.5409
63.03|Kabupaten Banjar|Kalimantan Selatan|Martapura|-3.409|114.848|8|1|-3.3929|114.8423
63.72|Kota Banjarbaru|Kalimantan Selatan||-3.439|114.831|8|1|-3.4612|114.8244
63.71|Kota Banjarmasin|Kalimantan Selatan||-3.327|114.589|8|1|-3.3189|114.5913
33.04|Kabupaten Banjarnegara|Jawa Tengah||-7.396|109.696|7|1|-7.3960|109.6939
73.03|Kabupaten Bantaeng|Sulawesi Selatan||-5.553|119.967|8|1|-5.5458|119.9460
34.02|Kabupaten Bantul|DI Yogyakarta||-7.886|110.328|7|1|-7.8795|110.3318
16.07|Kabupaten Banyuasin|Sumatera Selatan|Pangkalan Balai|-2.917|104.407|7|1|-2.9139|104.4069
33.02|Kabupaten Banyumas|Jawa Tengah|Purwokerto|-7.423|109.230|7|1|-7.4244|109.2292
35.10|Kabupaten Banyuwangi|Jawa Timur||-8.223|114.366|7|1|-8.2095|114.3726
63.04|Kabupaten Barito Kuala|Kalimantan Selatan|Marabahan|-2.978|114.766|8|1|-2.9846|114.7749
62.04|Kabupaten Barito Selatan|Kalimantan Tengah|Buntok|-1.719|114.845|7|1|-1.7197|114.8450
62.13|Kabupaten Barito Timur|Kalimantan Tengah|Tamiang Layang|-2.115|115.169|7|1|-2.1179|115.1714
62.05|Kabupaten Barito Utara|Kalimantan Tengah|Muara Teweh|-0.952|114.898|7|1|-0.9595|114.8932
73.11|Kabupaten Barru|Sulawesi Selatan||-4.414|119.617|8|1|-4.4070|119.6196
21.71|Kota Batam|Kepulauan Riau||1.129|104.055|7|1|1.1265|104.0530
33.25|Kabupaten Batang|Jawa Tengah||-6.911|109.730|7|1|-6.9077|109.7293
15.04|Kabupaten Batanghari|Jambi|Muara Bulian|-1.694|103.273|7|1|-1.7116|103.2548
35.79|Kota Batu|Jawa Timur||-7.863|112.513|7|2|-7.8701|112.5263
12.19|Kabupaten Batu Bara|Sumatera Utara|Limapuluh|3.172|99.421|7|1|3.1687|99.4175
74.72|Kota Bau Bau|Sulawesi Tenggara|Bau-Bau|-5.485|122.585|8|1|-5.4570|122.6056
32.16|Kabupaten Bekasi|Jawa Barat|Cikarang Pusat|-6.247|107.148|7|1|-6.3644|107.1723
32.75|Kota Bekasi|Jawa Barat||-6.236|106.994|7|1|-6.2407|106.9996
19.02|Kabupaten Belitung|Kepulauan Bangka Belitung|Tanjung Pandan|-2.742|107.654|7|1|-2.7415|107.6379
19.06|Kabupaten Belitung Timur|Kepulauan Bangka Belitung|Manggar|-2.883|108.239|7|1|-2.8532|108.2947
53.04|Kabupaten Belu|Nusa Tenggara Timur|Atambua|-9.106|124.874|8|1|-9.1053|124.8957
11.17|Kabupaten Bener Meriah|Aceh|Simpang Tiga Redelong|4.703|96.862|7|2|4.7253|96.8705
14.03|Kabupaten Bengkalis|Riau||1.473|102.113|7|1|1.4707|102.1062
61.07|Kabupaten Bengkayang|Kalimantan Barat||0.869|109.497|7|1|0.8263|109.4831
17.71|Kota Bengkulu|Bengkulu||-3.793|102.261|7|1|-3.8001|102.2591
17.01|Kabupaten Bengkulu Selatan|Bengkulu|Manna|-4.440|102.895|7|1|-4.4558|102.9062
17.09|Kabupaten Bengkulu Tengah|Bengkulu|Karang Tinggi|-3.773|102.390|7|1|-3.7464|102.4249
17.03|Kabupaten Bengkulu Utara|Bengkulu|Arga Makmur|-3.437|102.202|7|1|-3.4400|102.1972
64.03|Kabupaten Berau|Kalimantan Timur|Tanjung Redeb|2.150|117.508|8|1|2.1510|117.5041
91.06|Kabupaten Biak Numfor|Papua||-1.171|136.090|9|1|-1.1857|136.0872
52.06|Kabupaten Bima|Nusa Tenggara Barat|Woha|-8.557|118.670|8|1|-8.5062|118.6196
52.72|Kota Bima|Nusa Tenggara Barat||-8.462|118.749|8|1|-8.4531|118.7295
12.75|Kota Binjai|Sumatera Utara||3.603|98.483|7|1|3.6081|98.4974
21.01|Kabupaten Bintan|Kepulauan Riau|Bandar Seri Bentan|1.087|104.502|7|1|1.0869|104.5036
11.11|Kabupaten Bireuen|Aceh||5.208|96.726|7|1|5.1979|96.7023
71.72|Kota Bitung|Sulawesi Utara||1.445|125.182|8|1|1.4347|125.1297
35.05|Kabupaten Blitar|Jawa Timur|Kanigoro|-8.124|112.213|7|1|-8.1298|112.2178
35.72|Kota Blitar|Jawa Timur||-8.099|112.165|7|1|-8.0980|112.1640
33.16|Kabupaten Blora|Jawa Tengah||-6.970|111.415|7|1|-6.9689|111.4122
75.02|Kabupaten Boalemo|Gorontalo|Tilamuta|0.529|122.348|8|1|0.5284|122.3440
32.01|Kabupaten Bogor|Jawa Barat|Cibinong|-6.479|106.825|7|1|-6.4802|106.8233
32.71|Kota Bogor|Jawa Barat||-6.595|106.794|7|2|-6.6073|106.7720
35.22|Kabupaten Bojonegoro|Jawa Timur||-7.150|111.882|7|1|-7.1494|111.8808
71.01|Kabupaten Bolaang Mongondow|Sulawesi Utara|Lolak|0.871|124.024|8|1|0.8758|124.0111
71.11|Kabupaten Bolaang Mongondow Selatan|Sulawesi Utara|Molibagu|0.384|124.048|8|1|0.3819|123.9843
71.10|Kabupaten Bolaang Mongondow Timur|Sulawesi Utara|Tutuyan|0.769|124.613|8|1|0.7642|124.6145
71.08|Kabupaten Bolaang Mongondow Utara|Sulawesi Utara|	Boroko|0.906|123.259|8|1|0.9066|123.2651
74.06|Kabupaten Bombana|Sulawesi Tenggara|Rumbia|-4.747|122.011|8|1|-4.7474|122.0100
35.11|Kabupaten Bondowoso|Jawa Timur||-7.914|113.822|7|1|-7.9127|113.8209
73.08|Kabupaten Bone|Sulawesi Selatan|Watampone|-4.539|120.309|8|1|-4.5343|120.3290
75.03|Kabupaten Bone Bolango|Gorontalo|Suwawa|0.557|123.144|8|1|0.5514|123.1384
64.74|Kota Bontang|Kalimantan Timur||0.070|117.444|8|1|0.1193|117.4860
93.02|Kabupaten Boven Digoel|Papua Selatan|Tanah Merah|-6.100|140.321|9|1|-6.0980|140.2969
33.09|Kabupaten Boyolali|Jawa Tengah||-7.546|110.611|7|1|-7.5317|110.5969
33.29|Kabupaten Brebes|Jawa Tengah||-6.870|109.039|7|1|-6.8707|109.0361
13.75|Kota Bukittinggi|Sumatera Barat||-0.285|100.368|7|2|-0.3049|100.3725
51.08|Kabupaten Buleleng|Bali|Singaraja|-8.125|115.093|8|1|-8.1058|115.0891
73.02|Kabupaten Bulukumba|Sulawesi Selatan||-5.558|120.193|8|1|-5.5535|120.1930
65.01|Kabupaten Bulungan|Kalimantan Utara|Tanjung Selor|2.841|117.398|8|1|2.8439|117.3649
15.08|Kabupaten Bungo|Jambi|Muara Bungo|-1.516|102.119|7|1|-1.4830|102.1151
72.05|Kabupaten Buol|Sulawesi Tengah||1.169|121.410|8|1|1.1566|121.4381
81.04|Kabupaten Buru|Maluku|Namlea|-3.259|127.103|9|1|-3.2578|127.0990
81.09|Kabupaten Buru Selatan|Maluku|Namrole|-3.838|126.734|9|1|-3.7924|126.8412
74.04|Kabupaten Buton|Sulawesi Tenggara|Pasarwajo|-5.496|122.840|8|1|-5.4998|122.8456
74.15|Kabupaten Buton Selatan|Sulawesi Tenggara|Batauga|-5.608|122.601|8|1|-5.5899|122.5965
74.14|Kabupaten Buton Tengah|Sulawesi Tenggara|Labungkari|-5.316|122.532|8|1|-5.2917|122.4961
74.10|Kabupaten Buton Utara|Sulawesi Tenggara|Buranga|-4.801|122.983|8|1|-4.7842|123.1803
32.07|Kabupaten Ciamis|Jawa Barat||-7.326|108.351|7|1|-7.3266|108.3510
32.03|Kabupaten Cianjur|Jawa Barat||-6.823|107.139|7|1|-6.8208|107.1393
33.01|Kabupaten Cilacap|Jawa Tengah||-7.726|109.010|7|1|-7.7272|109.0086
36.72|Kota Cilegon|Banten||-6.010|106.042|7|1|-6.0151|106.0488
32.77|Kota Cimahi|Jawa Barat||-6.871|107.555|7|2|-6.8728|107.5416
32.09|Kabupaten Cirebon|Jawa Barat|Sumber|-6.765|108.479|7|1|-6.7637|108.4782
32.74|Kota Cirebon|Jawa Barat||-6.707|108.558|7|1|-6.7100|108.5583
12.11|Kabupaten Dairi|Sumatera Utara|Sidikalang|2.748|98.314|7|2|2.7471|98.3143
94.08|Kabupaten Deiyai|Papua Tengah|Tigi|-4.032|136.299|9|2|-4.0410|136.2786
12.07|Kabupaten Deli Serdang|Sumatera Utara|Lubuk Pakam|3.551|98.866|7|1|3.5582|98.8802
33.21|Kabupaten Demak|Jawa Tengah||-6.891|110.638|7|1|-6.8945|110.6372
51.71|Kota Denpasar|Bali||-8.654|115.217|8|1|-8.6584|115.2135
32.76|Kota Depok|Jawa Barat||-6.394|106.823|7|1|-6.3840|106.7720
13.10|Kabupaten Dharmasraya|Sumatera Barat|Pulau Punjung|-0.953|101.494|7|1|-0.9557|101.5014
94.06|Kabupaten Dogiyai|Papua Tengah|Kigamani|-4.005|136.038|9|2|-4.0392|136.0255
52.05|Kabupaten Dompu|Nusa Tenggara Barat||-8.534|118.465|8|1|-8.5397|118.4578
72.03|Kabupaten Donggala|Sulawesi Tengah|Banawa|-0.678|119.753|8|1|-0.6676|119.7420
14.72|Kota Dumai|Riau||1.605|101.392|7|1|1.5810|101.3860
16.11|Kabupaten Empat Lawang|Sumatera Selatan|Tebing Tinggi|-3.610|103.103|7|0|-3.5942|103.9364
53.08|Kabupaten Ende|Nusa Tenggara Timur||-8.843|121.662|8|1|-8.8541|121.6546
73.16|Kabupaten Enrekang|Sulawesi Selatan||-3.588|119.770|8|1|-3.5628|119.7736
92.03|Kabupaten Fak Fak|Papua Barat|Fakfak|-2.929|132.294|9|1|-2.9321|132.2959
53.06|Kabupaten Flores Timur|Nusa Tenggara Timur|Larantuka|-8.326|123.003|8|1|-8.3441|122.9818
32.05|Kabupaten Garut|Jawa Barat|Tarogong Kidul|-7.203|107.886|7|2|-7.2162|107.9008
11.13|Kabupaten Gayo Lues|Aceh|Blang Kejeren|3.993|97.325|7|2|3.9971|97.3386
51.04|Kabupaten Gianyar|Bali||-8.541|115.324|8|1|-8.5430|115.3250
75.01|Kabupaten Gorontalo|Gorontalo|Limboto|0.629|122.981|8|1|0.6264|122.9801
75.71|Kota Gorontalo|Gorontalo||0.532|123.060|8|1|0.5378|123.0603
75.05|Kabupaten Gorontalo Utara|Gorontalo|Kwandang|0.791|122.869|8|1|0.8357|122.9157
73.06|Kabupaten Gowa|Sulawesi Selatan|Sungguminasa|-5.200|119.453|8|1|-5.2022|119.4506
35.25|Kabupaten Gresik|Jawa Timur||-7.171|112.600|7|1|-7.1665|112.6139
33.15|Kabupaten Grobogan|Jawa Tengah|Purwodadi|-7.082|110.917|7|1|-7.0810|110.9162
62.10|Kabupaten Gunung Mas|Kalimantan Tengah|Kuala Kurun|-1.127|113.844|7|1|-1.1005|113.8670
34.03|Kabupaten Gunungkidul|DI Yogyakarta|Wonosari|-7.964|110.602|7|1|-7.9642|110.5997
12.78|Kota Gunungsitoli|Sumatera Utara||1.283|97.613|7|1|1.2937|97.6097
82.01|Kabupaten Halmahera Barat|Maluku Utara|Jailolo|1.080|127.480|9|1|1.0656|127.4672
82.04|Kabupaten Halmahera Selatan|Maluku Utara|Labuha|-0.645|127.505|9|1|-0.6245|127.4770
82.02|Kabupaten Halmahera Tengah|Maluku Utara|Weda|0.330|127.870|9|1|0.3309|127.8779
82.06|Kabupaten Halmahera Timur|Maluku Utara|Maba|0.677|128.284|9|1|0.6942|128.2948
82.03|Kabupaten Halmahera Utara|Maluku Utara|Tobelo|1.728|127.992|9|1|1.7258|128.0100
63.06|Kabupaten Hulu Sungai Selatan|Kalimantan Selatan|Kandangan|-2.787|115.266|8|1|-2.7853|115.2683
63.07|Kabupaten Hulu Sungai Tengah|Kalimantan Selatan|Barabai|-2.585|115.385|8|1|-2.5816|115.3828
63.08|Kabupaten Hulu Sungai Utara|Kalimantan Selatan|Amuntai|-2.419|115.254|8|1|-2.4205|115.2547
12.16|Kabupaten Humbang Hasundutan|Sumatera Utara|Dolok Sanggul|2.250|98.790|7|2|2.2612|98.7474
14.04|Kabupaten Indragiri Hilir|Riau|Tembilahan|-0.315|103.158|7|1|-0.3292|103.1564
14.02|Kabupaten Indragiri Hulu|Riau|Rengat|-0.393|102.438|7|1|-0.3908|102.4402
32.12|Kabupaten Indramayu|Jawa Barat||-6.327|108.323|7|1|-6.3269|108.3219
94.07|Kabupaten Intan Jaya|Papua Tengah|Sugapa|-3.741|137.044|9|3|-3.7394|137.0392
31.73|Kota Jakarta Barat|DKI Jakarta|Kembangan|-6.184|106.737|7|1|-6.1701|106.8311
31.71|Kota Jakarta Pusat|DKI Jakarta|Menteng|-6.173|106.819|7|1|-6.1701|106.8311
31.74|Kota Jakarta Selatan|DKI Jakarta|Kebayoran Baru|-6.248|106.808|7|1|-6.1701|106.8311
31.75|Kota Jakarta Timur|DKI Jakarta|Cakung|-6.214|106.944|7|1|-6.1701|106.8311
31.72|Kota Jakarta Utara|DKI Jakarta|Koja|-6.120|106.892|7|1|-6.1701|106.8311
15.71|Kota Jambi|Jambi||-1.631|103.607|7|1|-1.5941|103.6082
91.03|Kabupaten Jayapura|Papua|Sentani|-2.550|140.477|9|1|-2.5343|140.4585
91.71|Kota Jayapura|Papua||-2.563|140.693|9|1|-2.5447|140.6991
95.01|Kabupaten Jayawijaya|Papua Pegunungan|Wamena|-4.099|138.943|9|2|-4.0995|138.9418
35.09|Kabupaten Jember|Jawa Timur||-8.170|113.702|7|1|-8.1685|113.7005
51.01|Kabupaten Jembrana|Bali|Negara|-8.357|114.637|8|1|-8.3437|114.5695
73.04|Kabupaten Jeneponto|Sulawesi Selatan|Bontosunggu|-5.677|119.749|8|1|-5.6762|119.7396
33.20|Kabupaten Jepara|Jawa Tengah||-6.590|110.668|7|1|-6.5911|110.6666
35.17|Kabupaten Jombang|Jawa Timur||-7.556|112.235|7|1|-7.5568|112.2322
92.08|Kabupaten Kaimana|Papua Barat||-3.640|133.740|9|1|-3.6241|133.7052
14.01|Kabupaten Kampar|Riau|Bangkinang|0.314|101.018|7|1|0.3468|101.0275
62.03|Kabupaten Kapuas|Kalimantan Tengah|Kuala Kapuas|-2.964|114.416|7|1|-2.9648|114.4159
61.06|Kabupaten Kapuas Hulu|Kalimantan Barat|Putussibau|0.879|112.925|7|1|0.8711|112.9235
33.13|Kabupaten Karanganyar|Jawa Tengah||-7.596|110.940|7|1|-7.5943|110.9386
51.07|Kabupaten Karangasem|Bali|Amlapura|-8.439|115.612|8|1|-8.4552|115.5982
32.15|Kabupaten Karawang|Jawa Barat|Karawang Barat|-6.302|107.305|7|1|-6.3104|107.2923
21.02|Kabupaten Karimun|Kepulauan Riau|Tanjung Balai Karimun|1.033|103.376|7|1|1.0256|103.3905
12.06|Kabupaten Karo|Sumatera Utara|Kabanjahe|3.111|98.501|7|2|3.1047|98.4979
62.06|Kabupaten Katingan|Kalimantan Tengah|	Kasongan|-1.881|113.399|7|1|-1.9133|113.3913
17.04|Kabupaten Kaur|Bengkulu|Bintuhan|-4.759|103.349|7|1|-4.7847|103.3450
61.11|Kabupaten Kayong Utara|Kalimantan Barat|Sukadana|-1.253|109.954|7|1|-1.2413|109.9492
33.05|Kabupaten Kebumen|Jawa Tengah||-7.668|109.654|7|1|-7.6687|109.6501
35.06|Kabupaten Kediri|Jawa Timur|Ngasem|-7.802|112.041|7|1|-7.8194|112.0415
35.71|Kota Kediri|Jawa Timur||-7.812|112.014|7|1|-7.8269|112.0100
91.11|Kabupaten Keerom|Papua|Waris|-2.909|140.773|9|1|-2.9064|140.7500
33.24|Kabupaten Kendal|Jawa Tengah||-6.923|110.204|7|1|-6.9227|110.2028
74.71|Kota Kendari|Sulawesi Tenggara||-3.973|122.512|8|1|-3.9660|122.5166
71.09|Kabupaten Kep. Siau Tagulandang Biaro|Sulawesi Utara|Ondong Siau|2.745|125.362|8|1|2.7420|125.3603
17.08|Kabupaten Kepahiang|Bengkulu||-3.625|102.556|7|2|-3.6414|102.5743
21.05|Kabupaten Kepulauan Anambas|Kepulauan Riau|Tarempa|3.215|106.249|7|1|3.2169|106.2159
81.07|Kabupaten Kepulauan Aru|Maluku|Dobo|-5.775|134.215|9|1|-5.7609|134.2322
13.09|Kabupaten Kepulauan Mentawai|Sumatera Barat|Tuapejat|-2.054|99.580|7|1|-2.0421|99.5825
14.10|Kabupaten Kepulauan Meranti|Riau|Selatpanjang|1.001|102.726|7|1|1.0144|102.7130
71.03|Kabupaten Kepulauan Sangihe|Sulawesi Utara|Tahuna|3.612|125.500|8|1|3.6088|125.4879
73.01|Kabupaten Kepulauan Selayar|Sulawesi Selatan|Benteng|-6.120|120.466|8|1|-6.1177|120.4599
31.01|Kabupaten Kepulauan Seribu|DKI Jakarta|Pulau Pramuka|-5.746|106.613|7|1|-5.7454|106.6132
82.05|Kabupaten Kepulauan Sula|Maluku Utara|Sanana|-2.007|125.964|9|1|-2.0627|125.9800
71.04|Kabupaten Kepulauan Talaud|Sulawesi Utara|Melonguane|4.006|126.682|8|1|4.0056|126.6771
81.03|Kabupaten Kepulauan Tanimbar|Maluku||-7.970|131.312|9|1|-7.9746|131.3039
91.05|Kabupaten Kepulauan Yapen|Papua|Serui|-1.874|136.237|9|1|-1.8853|136.2415
15.01|Kabupaten Kerinci|Jambi|Siulak|-2.057|101.388|7|2|-1.9679|101.3562
61.04|Kabupaten Ketapang|Kalimantan Barat||-1.844|109.979|7|1|-1.8384|109.9743
33.10|Kabupaten Klaten|Jawa Tengah||-7.712|110.592|7|1|-7.6898|110.6166
51.05|Kabupaten Klungkung|Bali|Semarapura|-8.534|115.403|8|1|-8.5369|115.4030
74.01|Kabupaten Kolaka|Sulawesi Tenggara||-4.061|121.616|8|1|-4.0595|121.5917
74.11|Kabupaten Kolaka Timur|Sulawesi Tenggara|Tirawuta|-4.001|121.862|8|1|-4.0261|121.9214
74.08|Kabupaten Kolaka Utara|Sulawesi Tenggara|Lasusua|-3.490|120.888|8|1|-3.4986|120.8741
74.02|Kabupaten Konawe|Sulawesi Tenggara|Unaaha|-3.854|122.043|8|1|-3.8544|122.0498
74.12|Kabupaten Konawe Kepulauan|Sulawesi Tenggara|Langara|-4.053|122.989|8|0|-4.0274|123.9890
74.05|Kabupaten Konawe Selatan|Sulawesi Tenggara|Andolo|-4.332|122.281|8|1|-4.3450|122.1972
74.09|Kabupaten Konawe Utara|Sulawesi Tenggara|Wanggudu|-3.512|122.111|8|1|-3.5148|122.1084
63.02|Kabupaten Kotabaru|Kalimantan Selatan||-3.236|116.228|8|1|-3.2417|116.2265
71.74|Kota Kotamobagu|Sulawesi Utara||0.743|124.313|8|1|0.7373|124.3167
62.01|Kabupaten Kotawaringin Barat|Kalimantan Tengah|Pangkalan Bun|-2.692|111.634|7|1|-2.6713|111.6369
62.02|Kabupaten Kotawaringin Timur|Kalimantan Tengah|Sampit|-2.538|112.941|7|1|-2.5453|112.9635
14.09|Kabupaten Kuantan Singingi|Riau|Taluk Kuantan|-0.505|101.538|7|1|-0.5213|101.5345
61.12|Kabupaten Kubu Raya|Kalimantan Barat|Sungai Raya|-0.127|109.404|7|1|-0.1306|109.4076
33.19|Kabupaten Kudus|Jawa Tengah||-6.806|110.842|7|1|-6.8041|110.8325
34.01|Kabupaten Kulon Progo|DI Yogyakarta|Wates|-7.858|110.159|7|1|-7.8672|110.1484
32.08|Kabupaten Kuningan|Jawa Barat||-6.976|108.483|7|2|-6.9818|108.4763
53.01|Kabupaten Kupang|Nusa Tenggara Timur|Oelamasi|-10.073|123.864|8|1|-10.0915|123.8555
53.71|Kota Kupang|Nusa Tenggara Timur||-10.154|123.619|8|1|-10.1646|123.5795
64.07|Kabupaten Kutai Barat|Kalimantan Timur|Sendawar|-0.237|115.696|8|1|-0.2333|115.6862
64.02|Kabupaten Kutai Kartanegara|Kalimantan Timur|Tenggarong|-0.443|116.999|8|1|-0.4130|116.9867
64.08|Kabupaten Kutai Timur|Kalimantan Timur|Sangatta|0.526|117.608|8|1|0.5217|117.6102
12.10|Kabupaten Labuhanbatu|Sumatera Utara|Rantau Prapat|2.070|99.857|7|1|2.0947|99.8339
12.22|Kabupaten Labuhanbatu Selatan|Sumatera Utara|Pinang|1.868|100.041|7|1|1.8953|100.0837
12.23|Kabupaten Labuhanbatu Utara|Sumatera Utara|Aek Kanopan|2.563|99.658|7|1|2.5686|99.6427
16.04|Kabupaten Lahat|Sumatera Selatan||-3.778|103.550|7|1|-3.7887|103.5395
62.09|Kabupaten Lamandau|Kalimantan Tengah|Nanga Bulik|-2.185|111.428|7|1|-2.1406|111.3704
35.24|Kabupaten Lamongan|Jawa Timur||-7.121|112.415|7|1|-7.1201|112.4144
18.04|Kabupaten Lampung Barat|Lampung|Liwa|-5.019|104.061|7|2|-5.0363|104.0826
18.01|Kabupaten Lampung Selatan|Lampung|Kalianda|-5.718|105.585|7|1|-5.7169|105.5870
18.02|Kabupaten Lampung Tengah|Lampung|Gunung Sugih|-4.977|105.210|7|1|-4.9803|105.2115
18.07|Kabupaten Lampung Timur|Lampung|Sukadana|-5.048|105.528|7|1|-5.0664|105.5508
18.03|Kabupaten Lampung Utara|Lampung|Kotabumi|-4.829|104.887|7|1|-4.8190|104.8796
61.08|Kabupaten Landak|Kalimantan Barat|Ngabang|0.375|109.938|7|1|0.3807|109.9534
12.05|Kabupaten Langkat|Sumatera Utara|Stabat|3.743|98.448|7|1|3.7627|98.4498
11.74|Kota Langsa|Aceh||4.469|97.966|7|1|4.4699|97.9712
95.07|Kabupaten Lanny Jaya|Papua Pegunungan|Tiom|-3.924|138.450|9|3|-3.9268|138.4638
36.02|Kabupaten Lebak|Banten|Rangkasbitung|-6.361|106.246|7|1|-6.3598|106.2453
17.07|Kabupaten Lebong|Bengkulu|Muara Aman|-3.157|102.183|7|1|-3.1199|102.1998
53.13|Kabupaten Lembata|Nusa Tenggara Timur|Lewoleba|-8.360|123.459|8|2|-8.3723|123.4169
11.73|Kota Lhokseumawe|Aceh||5.179|97.149|7|1|5.1800|97.1420
13.07|Kabupaten Lima Puluh Kota|Sumatera Barat|Sarilamak|-0.152|100.661|7|1|-0.1508|100.6639
21.04|Kabupaten Lingga|Kepulauan Riau|Daik|-0.210|104.605|7|1|-0.2298|104.6086
52.01|Kabupaten Lombok Barat|Nusa Tenggara Barat|Gerung|-8.681|116.137|8|1|-8.6685|116.1352
52.02|Kabupaten Lombok Tengah|Nusa Tenggara Barat|Praya|-8.706|116.270|8|1|-8.7026|116.2676
52.03|Kabupaten Lombok Timur|Nusa Tenggara Barat|Selong|-8.651|116.530|8|1|-8.6507|116.5383
52.08|Kabupaten Lombok Utara|Nusa Tenggara Barat|Tanjung|-8.356|116.159|8|1|-8.3544|116.1586
16.73|Kota Lubuk Linggau|Sumatera Selatan|Lubuklinggau|-3.326|102.825|7|1|-3.2971|102.8610
35.08|Kabupaten Lumajang|Jawa Timur||-8.135|113.224|7|1|-8.1346|113.2233
73.17|Kabupaten Luwu|Sulawesi Selatan|Belopa|-3.395|120.366|8|1|-3.3923|120.3672
73.24|Kabupaten Luwu Timur|Sulawesi Selatan|Malili|-2.616|121.124|8|1|-2.6387|121.0854
73.22|Kabupaten Luwu Utara|Sulawesi Selatan|Masamba|-2.550|120.346|8|1|-2.5534|120.3276
35.19|Kabupaten Madiun|Jawa Timur|Caruban|-7.539|111.653|7|1|-7.5483|111.6607
35.77|Kota Madiun|Jawa Timur||-7.624|111.521|7|1|-7.6292|111.5153
33.08|Kabupaten Magelang|Jawa Tengah|Mungkid|-7.597|110.224|7|1|-7.5603|110.2202
33.71|Kota Magelang|Jawa Tengah||-7.504|110.221|7|1|-7.4771|110.2168
35.20|Kabupaten Magetan|Jawa Timur||-7.656|111.329|7|1|-7.6561|111.3271
64.11|Kabupaten Mahakam Ulu|Kalimantan Timur|Ujoh Bilang|0.506|115.271|8|1|0.5017|115.2704
32.10|Kabupaten Majalengka|Jawa Barat||-6.836|108.228|7|1|-6.8354|108.2199
76.05|Kabupaten Majene|Sulawesi Barat|Banggae|-3.548|118.959|8|1|-3.5491|118.9585
73.71|Kota Makassar|Sulawesi Selatan||-5.133|119.408|8|1|-5.1304|119.4197
53.21|Kabupaten Malaka|Nusa Tenggara Timur|Betun|-9.445|124.918|8|1|-9.5638|124.9085
35.07|Kabupaten Malang|Jawa Timur|Kepanjen|-8.105|112.573|7|1|-8.1401|112.5618
35.73|Kota Malang|Jawa Timur||-7.978|112.634|7|1|-7.9824|112.6297
65.02|Kabupaten Malinau|Kalimantan Utara||3.552|116.622|8|1|3.5866|116.6041
81.08|Kabupaten Maluku Barat Daya|Maluku|Tiakur|-8.148|127.802|9|1|-8.1705|127.7887
81.01|Kabupaten Maluku Tengah|Maluku|Masohi|-3.304|128.954|9|1|-3.3046|128.9592
81.02|Kabupaten Maluku Tenggara|Maluku|Langgur|-5.683|132.717|9|1|-5.6493|132.7335
76.03|Kabupaten Mamasa|Sulawesi Barat||-2.956|119.363|8|2|-2.9419|119.3764
91.20|Kabupaten Mamberamo Raya|Papua|Burmeso|-2.371|138.050|9|1|-2.3295|138.0444
95.05|Kabupaten Mamberamo Tengah|Papua Pegunungan|Kobakma|-3.672|139.061|9|2|-3.6664|139.0608
76.02|Kabupaten Mamuju|Sulawesi Barat||-2.690|118.885|8|1|-2.6749|118.8884
76.06|Kabupaten Mamuju Tengah|Sulawesi Barat|Tobadak|-2.082|119.301|8|1|-2.0924|119.4888
71.71|Kota Manado|Sulawesi Utara||1.485|124.849|8|1|1.4878|124.8431
12.13|Kabupaten Mandailing Natal|Sumatera Utara|Panyabungan|0.797|99.579|7|1|0.8608|99.5629
53.10|Kabupaten Manggarai|Nusa Tenggara Timur|Ruteng|-8.611|120.464|8|2|-8.6197|120.4622
53.15|Kabupaten Manggarai Barat|Nusa Tenggara Timur|Labuan Bajo|-8.496|119.894|8|1|-8.4929|119.8839
53.19|Kabupaten Manggarai Timur|Nusa Tenggara Timur|Borong|-8.749|120.609|8|1|-8.8187|120.6133
92.02|Kabupaten Manokwari|Papua Barat||-0.891|134.040|9|1|-0.8626|134.0726
92.11|Kabupaten Manokwari Selatan|Papua Barat|Ransiki|-1.506|134.169|9|1|-1.5113|134.1931
93.03|Kabupaten Mappi|Papua Selatan|Kepi|-6.528|139.319|9|1|-6.5286|139.3200
73.09|Kabupaten Maros|Sulawesi Selatan|Turikale|-5.016|119.574|8|1|-5.0065|119.5736
52.71|Kota Mataram|Nusa Tenggara Barat||-8.583|116.108|8|1|-8.5799|116.1007
96.05|Kabupaten Maybrat|Papua Barat Daya|Kumurkek|-1.257|132.499|9|1|-1.1586|132.4655
12.71|Kota Medan|Sumatera Utara||3.590|98.675|7|1|3.5752|98.6873
61.10|Kabupaten Melawi|Kalimantan Barat|Nanga Pinoh|-0.377|111.764|7|1|-0.3314|111.7366
61.02|Kabupaten Mempawah|Kalimantan Barat||0.351|108.962|7|1|0.3333|109.1000
15.02|Kabupaten Merangin|Jambi|Bangko|-2.060|102.274|7|1|-2.0687|102.2721
93.01|Kabupaten Merauke|Papua Selatan||-8.509|140.410|9|1|-8.4939|140.4006
18.11|Kabupaten Mesuji|Lampung||-3.873|105.428|7|1|-3.8731|105.4278
18.72|Kota Metro|Lampung||-5.114|105.307|7|1|-5.1147|105.3067
94.04|Kabupaten Mimika|Papua Tengah|Timika|-4.456|136.854|9|1|-4.5471|136.8915
71.02|Kabupaten Minahasa|Sulawesi Utara|Tondano|1.301|124.911|8|2|1.2963|124.9133
71.05|Kabupaten Minahasa Selatan|Sulawesi Utara|Amurang|1.213|124.597|8|1|1.1837|124.5690
71.07|Kabupaten Minahasa Tenggara|Sulawesi Utara|Ratahan|1.042|124.798|8|1|1.0547|124.8016
71.06|Kabupaten Minahasa Utara|Sulawesi Utara|Airmadidi|1.459|124.975|8|1|1.4293|124.9763
35.16|Kabupaten Mojokerto|Jawa Timur|Mojosari|-7.463|112.433|7|1|-7.5203|112.5591
35.76|Kota Mojokerto|Jawa Timur||-7.463|112.433|7|1|-7.4632|112.4309
72.06|Kabupaten Morowali|Sulawesi Tengah|Bungku|-2.481|121.934|8|1|-2.5440|121.9714
72.12|Kabupaten Morowali Utara|Sulawesi Tengah|Kolonodale|-1.977|121.336|8|1|-1.9933|121.3387
16.03|Kabupaten Muara Enim|Sumatera Selatan||-3.656|103.777|7|1|-3.6546|103.7766
15.05|Kabupaten Muaro Jambi|Jambi|Sengeti|-1.448|103.515|7|1|-1.4543|103.5107
17.06|Kabupaten Mukomuko|Bengkulu||-2.553|101.104|7|1|-2.5779|101.1174
74.03|Kabupaten Muna|Sulawesi Tenggara|Raha|-4.798|122.719|8|1|-4.8377|122.7286
74.13|Kabupaten Muna Barat|Sulawesi Tenggara|Sawerigadi|-4.792|122.494|8|1|-4.7901|122.4927
62.12|Kabupaten Murung Raya|Kalimantan Tengah|Puruk Cahu|-0.640|114.569|7|1|-0.6408|114.5687
16.06|Kabupaten Musi Banyuasin|Sumatera Selatan|Sekayu|-2.889|103.840|7|1|-2.8856|103.8360
16.05|Kabupaten Musi Rawas|Sumatera Selatan|Muara Beliti Baru|-3.244|103.012|7|1|-3.2419|103.0111
16.13|Kabupaten Musi Rawas Utara|Sumatera Selatan|Rupit|-2.735|102.901|7|1|-2.7085|102.9098
94.01|Kabupaten Nabire|Papua Tengah||-3.363|135.504|9|1|-3.3659|135.4939
11.15|Kabupaten Nagan Raya|Aceh|Suka Makmue|4.169|96.324|7|1|4.1759|96.3066
53.16|Kabupaten Nagekeo|Nusa Tenggara Timur|Mbay|-8.575|121.281|8|1|-8.5198|121.2957
21.03|Kabupaten Natuna|Kepulauan Riau|Ranai|3.923|108.337|7|1|3.9526|108.3834
95.08|Kabupaten Nduga|Papua Pegunungan|Kenyam|-4.407|138.239|9|1|-4.6061|138.3826
53.09|Kabupaten Ngada|Nusa Tenggara Timur|Bajawa|-8.785|120.975|8|2|-8.7884|120.9717
35.18|Kabupaten Nganjuk|Jawa Timur||-7.602|111.902|7|1|-7.6026|111.9001
35.21|Kabupaten Ngawi|Jawa Timur||-7.401|111.445|7|1|-7.4028|111.4432
12.04|Kabupaten Nias|Sumatera Utara|Gido|1.242|97.650|7|1|1.2299|97.6520
12.25|Kabupaten Nias Barat|Sumatera Utara|Lahomi|0.999|97.495|7|1|0.9993|97.4949
12.14|Kabupaten Nias Selatan|Sumatera Utara|Teluk Dalam|0.583|97.778|7|1|0.5686|97.8200
12.24|Kabupaten Nias Utara|Sumatera Utara|Lotu|1.389|97.381|7|0|1.3972|98.3546
65.03|Kabupaten Nunukan|Kalimantan Utara||4.077|117.719|8|1|4.1418|117.6485
16.10|Kabupaten Ogan Ilir|Sumatera Selatan|Indralaya|-3.261|104.653|7|1|-3.1906|104.6821
16.02|Kabupaten Ogan Komering Ilir|Sumatera Selatan|Kayu Agung|-3.412|104.823|7|1|-3.3932|104.8337
16.01|Kabupaten Ogan Komering Ulu|Sumatera Selatan|Baturaja|-4.166|104.198|7|1|-4.1214|104.1710
16.09|Kabupaten Ogan Komering Ulu Selatan|Sumatera Selatan|Muaradua|-4.532|104.095|7|1|-4.5335|104.0738
16.08|Kabupaten Ogan Komering Ulu Timur|Sumatera Selatan|Martapura|-4.369|104.358|7|1|-4.3159|104.3461
35.01|Kabupaten Pacitan|Jawa Timur||-8.194|111.103|7|1|-8.1945|111.1014
13.71|Kota Padang|Sumatera Barat||-0.876|100.387|7|1|-0.9242|100.3621
12.21|Kabupaten Padang Lawas|Sumatera Utara|Sibuhuan|1.056|99.776|7|1|1.0540|99.7325
12.20|Kabupaten Padang Lawas Utara|Sumatera Utara|Gunung Tua|1.495|99.620|7|1|1.5073|99.6244
13.74|Kota Padang Panjang|Sumatera Barat|Padangpanjang|-0.462|100.390|7|2|-0.4654|100.4018
13.05|Kabupaten Padang Pariaman|Sumatera Barat|Parit Malintang|-0.621|100.307|7|1|-0.6327|100.2784
12.77|Kota Padangsidimpuan|Sumatera Utara||1.378|99.271|7|1|1.3737|99.2705
16.72|Kota Pagar Alam|Sumatera Selatan||-4.039|103.197|7|2|-4.0213|103.2503
12.15|Kabupaten Pakpak Bharat|Sumatera Utara|Salak|2.541|98.323|7|2|2.5417|98.3237
62.71|Kota Palangkaraya|Kalimantan Tengah|Palangka Raya|-2.174|113.880|7|1|-2.2306|113.8901
16.71|Kota Palembang|Sumatera Selatan||-2.991|104.757|7|1|-2.9879|104.7604
73.73|Kota Palopo|Sulawesi Selatan||-3.008|120.202|8|1|-2.9945|120.1920
72.71|Kota Palu|Sulawesi Tengah||-0.900|119.891|8|1|-0.8940|119.8525
35.28|Kabupaten Pamekasan|Jawa Timur||-7.157|113.472|7|1|-7.1604|113.4814
36.01|Kabupaten Pandeglang|Banten||-6.317|106.115|7|1|-6.3088|106.1043
32.18|Kabupaten Pangandaran|Jawa Barat|Parigi|-7.615|108.499|7|1|-7.7015|108.4941
73.10|Kabupaten Pangkajene dan Kepulauan|Sulawesi Selatan||-4.846|119.560|8|1|-4.8372|119.5451
19.71|Kota Pangkal Pinang|Kepulauan Bangka Belitung|Pangkalpinang|-2.141|106.116|7|1|-2.1297|106.1119
94.03|Kabupaten Paniai|Papua Tengah|Enarotali|-3.941|136.422|9|3|-3.9314|136.3733
73.72|Kota Parepare|Sulawesi Selatan||-4.028|119.633|8|1|-4.0097|119.6363
13.77|Kota Pariaman|Sumatera Barat||-0.629|100.138|7|1|-0.6286|100.1197
72.08|Kabupaten Parigi Moutong|Sulawesi Tengah||-0.805|120.160|8|1|-0.8054|120.1755
13.08|Kabupaten Pasaman|Sumatera Barat|Lubuk Sikaping|0.140|100.167|7|1|0.1388|100.1656
13.12|Kabupaten Pasaman Barat|Sumatera Barat|Simpang Ampek|0.110|99.828|7|1|0.1074|99.8233
76.01|Kabupaten Pasangkayu|Sulawesi Barat||-1.174|119.377|8|1|-1.1743|119.3623
64.01|Kabupaten Paser|Kalimantan Timur|Tana Paser|-1.910|116.191|8|1|-1.9105|116.1990
35.14|Kabupaten Pasuruan|Jawa Timur|Bangil|-7.649|112.905|7|1|-7.5976|112.7834
35.75|Kota Pasuruan|Jawa Timur||-7.647|112.909|7|1|-7.6413|112.9057
33.18|Kabupaten Pati|Jawa Tengah||-6.752|111.040|7|1|-6.7536|111.0391
13.76|Kota Payakumbuh|Sumatera Barat||-0.223|100.632|7|1|-0.2244|100.6349
92.12|Kabupaten Pegunungan Arfak|Papua Barat|Anggi|-1.325|133.917|9|3|-1.3934|133.8739
95.02|Kabupaten Pegunungan Bintang|Papua Pegunungan|Oksibil|-4.891|140.640|9|2|-4.9041|140.6330
33.26|Kabupaten Pekalongan|Jawa Tengah|Kajen|-7.025|109.591|7|1|-7.0266|109.5901
33.75|Kota Pekalongan|Jawa Tengah||-6.897|109.662|7|1|-6.8902|109.6751
14.71|Kota Pekanbaru|Riau||0.513|101.447|7|1|0.5264|101.4506
14.05|Kabupaten Pelalawan|Riau|Pangkalan Kerinci|0.384|101.842|7|1|0.4016|101.8575
33.27|Kabupaten Pemalang|Jawa Tengah||-6.893|109.381|7|1|-6.8906|109.3796
12.72|Kota Pematangsiantar|Sumatera Utara||2.956|99.062|7|1|2.9541|99.0573
64.09|Kabupaten Penajam Paser Utara|Kalimantan Timur||-1.308|116.727|8|1|-1.3010|116.7369
16.12|Kabupaten Penukal Abab Lematang Ilir|Sumatera Selatan|Talang Ubi|-3.310|103.884|7|1|-3.2728|103.8241
18.09|Kabupaten Pesawaran|Lampung|Gedong Tataan|-5.398|105.070|7|1|-5.4005|105.0872
18.13|Kabupaten Pesisir Barat|Lampung|Krui|-5.188|103.935|7|1|-5.1869|103.9334
13.01|Kabupaten Pesisir Selatan|Sumatera Barat|Painan|-1.348|100.578|7|1|-1.3453|100.5790
11.07|Kabupaten Pidie|Aceh|Sigli|5.368|95.958|7|1|5.3809|95.9579
11.18|Kabupaten Pidie Jaya|Aceh|Meureudu|5.229|96.245|7|1|5.2329|96.2614
73.15|Kabupaten Pinrang|Sulawesi Selatan||-3.809|119.650|8|1|-3.8102|119.6511
75.04|Kabupaten Pohuwato|Gorontalo|Marisa|0.706|121.720|8|1|0.4687|121.9314
76.04|Kabupaten Polewali Mandar|Sulawesi Barat||-3.408|119.311|8|1|-3.4140|119.3171
35.02|Kabupaten Ponorogo|Jawa Timur||-7.871|111.463|7|1|-7.8713|111.4602
61.71|Kota Pontianak|Kalimantan Barat||-0.022|109.338|7|1|0.0414|109.3364
72.02|Kabupaten Poso|Sulawesi Tengah||-1.395|120.755|8|1|-1.3901|120.7555
16.74|Kota Prabumulih|Sumatera Selatan|	Kota Prabumulih|-3.369|104.308|7|1|-3.4231|104.2417
18.10|Kabupaten Pringsewu|Lampung||-5.344|105.006|7|1|-5.3480|104.9719
35.13|Kabupaten Probolinggo|Jawa Timur|Kraksaan|-7.762|113.416|7|1|-7.7603|113.4154
35.74|Kota Probolinggo|Jawa Timur||-7.754|113.214|7|1|-7.7440|113.2148
62.11|Kabupaten Pulang Pisau|Kalimantan Tengah||-2.716|114.305|7|1|-2.7505|114.2618
82.07|Kabupaten Pulau Morotai|Maluku Utara|Daruba|2.013|128.284|9|1|2.0455|128.3624
82.08|Kabupaten Pulau Taliabu|Maluku Utara|Bobong|-1.947|124.387|9|1|-1.9488|124.3839
94.05|Kabupaten Puncak|Papua Tengah|Ilaga|-3.972|137.642|9|3|-4.0013|137.6287
94.02|Kabupaten Puncak Jaya|Papua Tengah|Mulia|-3.716|137.988|9|3|-3.7294|137.9667
33.03|Kabupaten Purbalingga|Jawa Tengah||-7.389|109.364|7|1|-7.3889|109.3621
32.14|Kabupaten Purwakarta|Jawa Barat||-6.556|107.441|7|1|-6.5558|107.4410
33.06|Kabupaten Purworejo|Jawa Tengah||-7.714|110.008|7|1|-7.7120|110.0077
96.03|Kabupaten Raja Ampat|Papua Barat Daya|Waisai|-0.419|130.829|9|1|-0.4240|130.8201
17.02|Kabupaten Rejang Lebong|Bengkulu|Curup|-3.478|102.532|7|2|-3.4790|102.5258
33.17|Kabupaten Rembang|Jawa Tengah||-6.703|111.343|7|1|-6.7057|111.3479
14.07|Kabupaten Rokan Hilir|Riau|Bagansiapiapi|2.099|100.818|7|1|2.1615|100.8029
14.06|Kabupaten Rokan Hulu|Riau|Pasir Pengaraian|0.900|100.307|7|1|0.8959|100.3083
53.14|Kabupaten Rote Ndao|Nusa Tenggara Timur|Baa|-10.758|123.063|8|1|-10.7271|123.0480
11.72|Kota Sabang|Aceh||5.893|95.321|7|1|5.8938|95.3240
53.20|Kabupaten Sabu Raijua|Nusa Tenggara Timur|Seba|-10.453|121.878|8|1|-10.4561|121.8768
33.73|Kota Salatiga|Jawa Tengah||-7.330|110.501|7|2|-7.3297|110.4987
64.72|Kota Samarinda|Kalimantan Timur||-0.491|117.146|8|1|-0.5023|117.1203
61.01|Kabupaten Sambas|Kalimantan Barat||1.361|109.329|7|1|1.3614|109.3070
12.17|Kabupaten Samosir|Sumatera Utara|Pangururan|2.560|98.722|7|2|2.6067|98.6954
35.27|Kabupaten Sampang|Jawa Timur||-7.188|113.237|7|1|-7.1948|113.2518
61.03|Kabupaten Sanggau|Kalimantan Barat||0.123|110.596|7|1|0.1245|110.6023
91.10|Kabupaten Sarmi|Papua||-1.869|138.744|9|1|-1.8788|138.7544
15.03|Kabupaten Sarolangun|Jambi||-2.313|102.750|7|1|-2.3028|102.7242
13.73|Kota Sawahlunto|Sumatera Barat||-0.675|100.768|7|1|-0.6772|100.7745
61.09|Kabupaten Sekadau|Kalimantan Barat||0.007|110.955|7|1|0.0067|110.9548
17.05|Kabupaten Seluma|Bengkulu|Tais|-4.078|102.556|7|1|-4.0748|102.5856
33.22|Kabupaten Semarang|Jawa Tengah|	Ungaran|-7.129|110.404|7|1|-7.1350|110.4088
33.74|Kota Semarang|Jawa Tengah||-6.982|110.412|7|1|-6.9835|110.4453
81.06|Kabupaten Seram Bagian Barat|Maluku|Piru|-3.067|128.230|9|1|-3.0632|128.1886
81.05|Kabupaten Seram Bagian Timur|Maluku|Bula|-3.104|130.489|9|1|-3.1024|130.4860
36.04|Kabupaten Serang|Banten|Ciruas|-6.115|106.152|7|1|-6.1202|106.1732
36.73|Kota Serang|Banten||-6.120|106.173|7|1|-6.1168|106.1564
12.18|Kabupaten Serdang Bedagai|Sumatera Utara|Sei Rampah|3.491|99.126|7|1|3.5057|99.1121
62.07|Kabupaten Seruyan|Kalimantan Tengah|Kuala Pembuang|-3.414|112.542|7|1|-3.3818|112.5506
14.08|Kabupaten Siak|Riau|Siak Sri Indrapura|0.805|102.020|7|1|0.8120|102.0289
12.73|Kota Sibolga|Sumatera Utara||1.746|98.776|7|1|1.7380|98.7785
73.14|Kabupaten Sidenreng Rappang|Sulawesi Selatan|Pangkajene Sidenreng|-3.933|119.769|8|1|-3.9214|119.7864
35.15|Kabupaten Sidoarjo|Jawa Timur||-7.447|112.718|7|1|-7.4458|112.7164
72.10|Kabupaten Sigi|Sulawesi Tengah|Sigi Biromaru|-1.047|119.950|8|1|-0.9014|119.8746
13.03|Kabupaten Sijunjung|Sumatera Barat|Muaro Sijunjung|-0.666|100.945|7|1|-0.6608|100.9311
53.07|Kabupaten Sikka|Nusa Tenggara Timur|Maumere|-8.617|122.208|8|1|-8.6191|122.2168
12.08|Kabupaten Simalungun|Sumatera Utara|Raya|2.965|98.862|7|2|2.6673|98.9383
11.09|Kabupaten Simeulue|Aceh|Sinabang|2.461|96.380|7|1|2.4795|96.3805
61.72|Kota Singkawang|Kalimantan Barat||0.905|108.977|7|1|0.9107|108.9833
73.07|Kabupaten Sinjai|Sulawesi Selatan|Balangnipa|-5.120|120.235|8|1|-5.1243|120.2556
61.05|Kabupaten Sintang|Kalimantan Barat||0.079|111.495|7|1|-0.0758|111.4954
35.12|Kabupaten Situbondo|Jawa Timur||-7.707|114.002|7|1|-7.7069|114.0044
34.04|Kabupaten Sleman|DI Yogyakarta||-7.717|110.356|7|1|-7.7145|110.3553
13.02|Kabupaten Solok|Sumatera Barat|Arosuka|-0.952|100.621|7|2|-0.9522|100.6211
13.72|Kota Solok|Sumatera Barat||-0.799|100.653|7|1|-0.7961|100.6633
13.11|Kabupaten Solok Selatan|Sumatera Barat|Padang Aro|-1.556|101.240|7|2|-1.5505|101.2496
73.12|Kabupaten Soppeng|Sulawesi Selatan|Watansoppeng|-4.364|119.898|8|1|-4.3498|119.8863
96.01|Kabupaten Sorong|Papua Barat Daya|Aimas|-0.988|131.366|9|1|-1.0069|131.3360
96.71|Kota Sorong|Papua Barat Daya||-0.881|131.288|9|1|-0.8820|131.2820
96.02|Kabupaten Sorong Selatan|Papua Barat Daya|Teminabuan|-1.475|132.086|9|1|-1.4430|132.0120
33.14|Kabupaten Sragen|Jawa Tengah||-7.426|111.023|7|1|-7.4287|111.0173
32.13|Kabupaten Subang|Jawa Barat||-6.571|107.762|7|1|-6.5705|107.7608
11.75|Kota Subulussalam|Aceh||2.671|97.993|7|1|2.6539|98.0019
32.02|Kabupaten Sukabumi|Jawa Barat|Palabuhanratu|-6.989|106.550|7|1|-6.9882|106.5504
32.72|Kota Sukabumi|Jawa Barat||-6.918|106.932|7|2|-6.9211|106.9252
62.08|Kabupaten Sukamara|Kalimantan Tengah||-2.761|111.177|7|1|-2.7359|111.1665
33.11|Kabupaten Sukoharjo|Jawa Tengah||-7.665|110.836|7|1|-7.6862|110.8436
53.12|Kabupaten Sumba Barat|Nusa Tenggara Timur|Waikabubak|-9.647|119.394|8|1|-9.6337|119.4104
53.18|Kabupaten Sumba Barat Daya|Nusa Tenggara Timur|Tambolaka|-9.392|119.181|8|1|-9.3939|119.2214
53.17|Kabupaten Sumba Tengah|Nusa Tenggara Timur|Waibakul|-9.623|119.600|8|1|-9.5906|119.5769
53.11|Kabupaten Sumba Timur|Nusa Tenggara Timur|Waingapu|-9.661|120.261|8|1|-9.6450|120.2577
52.04|Kabupaten Sumbawa|Nusa Tenggara Barat|Sumbawa Besar|-8.490|117.420|8|1|-8.5028|117.4252
52.07|Kabupaten Sumbawa Barat|Nusa Tenggara Barat|Taliwang|-8.754|116.854|8|1|-8.7534|116.8510
32.11|Kabupaten Sumedang|Jawa Barat|Sumedang Utara|-6.861|107.921|7|1|-6.8597|107.9197
35.29|Kabupaten Sumenep|Jawa Timur||-7.014|113.864|7|1|-7.0079|113.8588
15.72|Kota Sungai Penuh|Jambi|Sungaipenuh|-2.071|101.396|7|2|-2.0662|101.3937
91.19|Kabupaten Supiori|Papua|Sorendiweri|-0.731|135.733|9|1|-0.7343|135.7367
35.78|Kota Surabaya|Jawa Timur||-7.259|112.747|7|1|-7.3365|112.7150
33.72|Kota Surakarta|Jawa Tengah||-7.569|110.829|7|1|-7.5745|110.8267
63.09|Kabupaten Tabalong|Kalimantan Selatan|Tanjung|-2.164|115.382|8|1|-2.1814|115.4395
51.02|Kabupaten Tabanan|Bali||-8.539|115.131|8|1|-8.5409|115.1246
73.05|Kabupaten Takalar|Sulawesi Selatan|Pattallassang|-5.425|119.441|8|1|-5.4206|119.4415
96.04|Kabupaten Tambrauw|Papua Barat Daya|Fef|-0.497|132.088|9|1|-0.5018|132.0849
65.04|Kabupaten Tana Tidung|Kalimantan Utara|Tideng Pale|3.602|116.903|8|1|3.6089|116.9078
73.18|Kabupaten Tana Toraja|Sulawesi Selatan|Makale|-3.087|119.857|8|2|-3.1066|119.8527
63.10|Kabupaten Tanah Bumbu|Kalimantan Selatan|Batulicin|-3.483|115.947|8|1|-3.4508|116.0019
13.04|Kabupaten Tanah Datar|Sumatera Barat|Batusangkar|-0.474|100.623|7|1|-0.4654|100.5921
63.01|Kabupaten Tanah Laut|Kalimantan Selatan|Pelaihari|-3.799|114.783|8|1|-3.7994|114.7643
36.03|Kabupaten Tangerang|Banten|Tigaraksa|-6.270|106.484|7|1|-6.2781|106.4853
36.71|Kota Tangerang|Banten||-6.164|106.641|7|1|-6.1698|106.6389
36.74|Kota Tangerang Selatan|Banten||-6.322|106.708|7|1|-6.2838|106.7140
18.06|Kabupaten Tanggamus|Lampung|Kota Agung|-5.481|104.682|7|1|-5.4758|104.6231
15.06|Kabupaten Tanjung Jabung Barat|Jambi|Kuala Tungkal|-0.827|103.461|7|1|-0.8193|103.4639
15.07|Kabupaten Tanjung Jabung Timur|Jambi|Muara Sabak|-1.206|103.790|7|1|-1.1274|103.8545
21.72|Kota Tanjung Pinang|Kepulauan Riau|Tanjungpinang|0.965|104.441|7|1|0.9279|104.4428
12.74|Kota Tanjungbalai|Sumatera Utara||2.948|99.767|7|1|2.9651|99.8004
12.03|Kabupaten Tapanuli Selatan|Sumatera Utara|Sipirok|1.520|99.303|7|1|1.6013|99.2734
12.01|Kabupaten Tapanuli Tengah|Sumatera Utara|Pandan|1.685|98.828|7|1|1.6825|98.8328
12.02|Kabupaten Tapanuli Utara|Sumatera Utara|Tarutung|2.022|98.962|7|2|2.0210|98.9647
63.05|Kabupaten Tapin|Kalimantan Selatan|Rantau|-2.932|115.163|8|1|-2.9307|115.1613
65.71|Kota Tarakan|Kalimantan Utara||3.314|117.605|8|1|3.2985|117.6199
32.06|Kabupaten Tasikmalaya|Jawa Barat|Singaparna|-7.361|108.113|7|1|-7.3499|108.1096
32.78|Kota Tasikmalaya|Jawa Barat||-7.316|108.197|7|1|-7.3259|108.2199
12.76|Kota Tebing Tinggi|Sumatera Utara||3.328|99.166|7|1|3.3294|99.1600
15.09|Kabupaten Tebo|Jambi|Muara Tebo|-1.466|102.358|7|1|-1.4888|102.4426
33.28|Kabupaten Tegal|Jawa Tengah|Slawi|-6.995|109.128|7|1|-6.9746|109.1388
33.76|Kota Tegal|Jawa Tengah||-6.870|109.137|7|1|-6.8674|109.1371
92.06|Kabupaten Teluk Bintuni|Papua Barat||-2.035|133.732|9|1|-2.1110|133.5236
92.07|Kabupaten Teluk Wondama|Papua Barat|Rasiei|-2.828|134.536|9|1|-2.8132|134.5321
33.23|Kabupaten Temanggung|Jawa Tengah||-7.315|110.182|7|2|-7.3164|110.1745
82.71|Kota Ternate|Maluku Utara||0.786|127.388|9|1|0.7985|127.3854
82.72|Kota Tidore Kepulauan|Maluku Utara||0.672|127.447|9|1|0.6517|127.4448
53.02|Kabupaten Timor Tengah Selatan|Nusa Tenggara Timur|Soe|-9.852|124.266|8|2|-9.8617|124.2713
53.03|Kabupaten Timor Tengah Utara|Nusa Tenggara Timur|Kefamenanu|-9.457|124.475|8|1|-9.4965|124.4773
12.12|Kabupaten Toba|Sumatera Utara|Balige|2.332|99.051|7|2|2.3316|99.0513
72.09|Kabupaten Tojo Una Una|Sulawesi Tengah|Ampana|-0.915|121.589|8|1|-0.8679|121.5858
72.04|Kabupaten Toli-Toli|Sulawesi Tengah|Tolitoli|1.018|120.798|8|1|1.0395|120.8182
95.04|Kabupaten Tolikara|Papua Pegunungan|Karubaga|-3.682|138.473|9|2|-3.6888|138.4809
71.73|Kota Tomohon|Sulawesi Utara||1.315|124.827|8|2|1.3190|124.8377
73.26|Kabupaten Toraja Utara|Sulawesi Selatan|Rantepao|-2.974|119.895|8|2|-2.9686|119.8986
35.03|Kabupaten Trenggalek|Jawa Timur||-8.048|111.709|7|1|-8.0494|111.7094
81.72|Kota Tual|Maluku||-5.635|132.752|9|1|-5.6505|132.7368
35.23|Kabupaten Tuban|Jawa Timur||-6.896|112.065|7|1|-6.8950|112.0640
18.05|Kabupaten Tulang Bawang|Lampung|Menggala|-4.495|105.220|7|1|-4.4946|105.2202
18.12|Kabupaten Tulang Bawang Barat|Lampung|Tulang Bawang Tengah|-4.499|105.120|7|1|-4.5023|105.0908
35.04|Kabupaten Tulungagung|Jawa Timur||-8.064|111.901|7|1|-8.0646|111.8998
73.13|Kabupaten Wajo|Sulawesi Selatan|Sengkang|-4.112|120.027|8|1|-4.1401|120.0313
74.07|Kabupaten Wakatobi|Sulawesi Tenggara|Wangi-Wangi|-5.328|123.539|8|1|-5.3247|123.5360
91.15|Kabupaten Waropen|Papua|Botawa|-2.241|136.379|9|1|-2.2452|136.3767
18.08|Kabupaten Way Kanan|Lampung|Blambangan Umpu|-4.506|104.511|7|1|-4.5338|104.4809
33.12|Kabupaten Wonogiri|Jawa Tengah||-7.815|110.926|7|1|-7.8145|110.9249
33.07|Kabupaten Wonosobo|Jawa Tengah||-7.358|109.905|7|2|-7.3592|109.9009
95.03|Kabupaten Yahukimo|Papua Pegunungan|Sumohai|-4.887|139.521|9|2|-4.4946|139.4957
95.06|Kabupaten Yalimo|Papua Pegunungan|Elelim|-3.779|139.383|9|2|-3.8182|139.4070
34.71|Kota Yogyakarta|DI Yogyakarta||-7.800|110.391|7|1|-7.7863|110.3692`;
