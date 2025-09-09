import { TemplateDataType } from "Data/PrepareData.js";
import TitleBar from "./TitleBar.js";
import Weather from "./WeatherView.js";
import GarbageView from "./Garbage.js";
import SonosView from "./SonosView.js";

export default function App(data: Readonly<TemplateDataType>) {
    return <div style={{
        fontSize: 22,
        display: 'flex',
        backgroundColor: '#fff',
        width: '800px',
        height: '480px',
    }}>
        <div className="screen">
            <div className="view view--full">
                <div className="layout layout--col layout--left layout--stretch-x layout--top gap--large">
                    {data.weather && <Weather data={data} />}
                    <div className="flex flex--row" style={{ gap: '15px' }}>
                        {data.garbage && <GarbageView garbage={data.garbage} />}
                        {data.sonos && <SonosView sonos={data.sonos} />}
                    </div>
                </div>

                <TitleBar />
            </div>
        </div>
    </div>
}
