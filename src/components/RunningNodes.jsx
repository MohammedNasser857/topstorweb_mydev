import React, { useState, useEffect, useRef, useCallback } from 'react';
import { configHost, getHostConfig, getAllHostConfigs } from '../api/nodes';
import ServerNode, { nodeLabel } from './Common/ServerNode';
import { IpInput, SubnetInput, ipError, hostOrIpError, SUBNET_VALUES } from './Common/NetFields';
import Button from './Common/Button';
import { PORT_GROUPS, parsePortList, samePorts, orderPorts, applyGroupSelect, applyGroupUnselect, bondLabels, portGroupToSend } from '../utils/bondRules';
import { ChevronDown } from 'lucide-react';

const TIMEZONE_OPTIONS = [
    { city: '0', timeZoneId: '-1', value: '-100', label: '-----------' },
    { city: 'International', timeZoneId: '1', value: '-12', label: '(GMT-12:00) International Date Line West' },
    { city: 'Midway', timeZoneId: '2', value: '-11', label: '(GMT-11:00) Midway Island, Samoa' },
    { city: 'Hawaii', timeZoneId: '3', value: '-10', label: '(GMT-10:00) Hawaii' },
    { city: 'Alaska', timeZoneId: '4', value: '-9', label: '(GMT-09:00) Alaska' },
    { city: 'Pacific', timeZoneId: '5', value: '-8', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { city: 'Tijuana', timeZoneId: '6', value: '-8', label: '(GMT-08:00) Tijuana, Baja California' },
    { city: 'Arizona', timeZoneId: '7', value: '-7', label: '(GMT-07:00) Arizona' },
    { city: 'Chihuahua', timeZoneId: '8', value: '-7', label: '(GMT-07:00) Chihuahua, La Paz, Mazatlan' },
    { city: 'Mountain', timeZoneId: '9', value: '-7', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { city: 'Canada', timeZoneId: '10', value: '-6', label: '(GMT-06:00) Central America' },
    { city: 'Canada', timeZoneId: '11', value: '-6', label: '(GMT-06:00) Central Time (US & Canada)' },
    { city: 'Guadalajara', timeZoneId: '12', value: '-6', label: '(GMT-06:00) Guadalajara, Mexico City, Monterrey' },
    { city: 'Saskatchewan', timeZoneId: '13', value: '-6', label: '(GMT-06:00) Saskatchewan' },
    { city: 'Lima', timeZoneId: '14', value: '-5', label: '(GMT-05:00) Bogota, Lima, Quito, Rio Branco' },
    { city: 'Lima', timeZoneId: '15', value: '-5', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { city: 'Indiana', timeZoneId: '16', value: '-5', label: '(GMT-05:00) Indiana (East)' },
    { city: 'Atlantic', timeZoneId: '17', value: '-4', label: '(GMT-04:00) Atlantic Time (Canada)' },
    { city: 'Caracas', timeZoneId: '18', value: '-4', label: '(GMT-04:00) Caracas, La Paz' },
    { city: 'Manaus', timeZoneId: '19', value: '-4', label: '(GMT-04:00) Manaus' },
    { city: 'Santiago', timeZoneId: '20', value: '-4', label: '(GMT-04:00) Santiago' },
    { city: 'Brasilia', timeZoneId: '22', value: '-3', label: '(GMT-03:00) Brasilia' },
    { city: 'Buenos', timeZoneId: '23', value: '-3', label: '(GMT-03:00) Buenos Aires, Georgetown' },
    { city: 'Greenland', timeZoneId: '24', value: '-3', label: '(GMT-03:00) Greenland' },
    { city: 'Montevideo', timeZoneId: '25', value: '-3', label: '(GMT-03:00) Montevideo' },
    { city: 'Verde', timeZoneId: '27', value: '-1', label: '(GMT-01:00) Cape Verde Is.' },
    { city: 'Azores', timeZoneId: '28', value: '-1', label: '(GMT-01:00) Azores' },
    { city: 'Casablanca', timeZoneId: '29', value: '0', label: '(GMT+00:00) Casablanca, Monrovia, Reykjavik' },
    { city: 'Greenwich', timeZoneId: '30', value: '0', label: '(GMT+00:00) Greenwich Mean Time : Dublin, Edinburgh, Lisbon, London' },
    { city: 'Amsterdam', timeZoneId: '31', value: '1', label: '(GMT+01:00) Amsterdam, Berlin, Bern, Rome, Stockholm, Vienna' },
    { city: 'Belgrade', timeZoneId: '32', value: '1', label: '(GMT+01:00) Belgrade, Bratislava, Budapest, Ljubljana, Prague' },
    { city: 'Brussels', timeZoneId: '33', value: '1', label: '(GMT+01:00) Brussels, Copenhagen, Madrid, Paris' },
    { city: 'Sarajevo', timeZoneId: '34', value: '1', label: '(GMT+01:00) Sarajevo, Skopje, Warsaw, Zagreb' },
    { city: 'GMT+1', timeZoneId: '35', value: '1', label: '(GMT+01:00) West Central Africa' },
    { city: 'Amman', timeZoneId: '36', value: '2', label: '(GMT+02:00) Amman' },
    { city: 'Athens', timeZoneId: '37', value: '2', label: '(GMT+02:00) Athens, Bucharest, Istanbul' },
    { city: 'Beirut', timeZoneId: '38', value: '2', label: '(GMT+02:00) Beirut' },
    { city: 'Cairo', timeZoneId: '39', value: '2', label: '(GMT+02:00) Cairo' },
    { city: 'Harare', timeZoneId: '40', value: '2', label: '(GMT+02:00) Harare, Pretoria' },
    { city: 'Helsinki', timeZoneId: '41', value: '2', label: '(GMT+02:00) Helsinki, Kyiv, Riga, Sofia, Tallinn, Vilnius' },
    { city: 'Jerusalem', timeZoneId: '42', value: '2', label: '(GMT+02:00) Jerusalem' },
    { city: 'Minsk', timeZoneId: '43', value: '2', label: '(GMT+02:00) Minsk' },
    { city: 'Windhoek', timeZoneId: '44', value: '2', label: '(GMT+02:00) Windhoek' },
    { city: 'Kuwait', timeZoneId: '45', value: '3', label: '(GMT+03:00) Kuwait, Riyadh, Baghdad' },
    { city: 'Moscow', timeZoneId: '46', value: '3', label: '(GMT+03:00) Moscow, St. Petersburg, Volgograd' },
    { city: 'Nairobi', timeZoneId: '47', value: '3', label: '(GMT+03:00) Nairobi' },
    { city: 'Tbilisi', timeZoneId: '48', value: '3', label: '(GMT+03:00) Tbilisi' },
    { city: 'Tehran', timeZoneId: '49', value: '3.5', label: '(GMT+03:30) Tehran' },
    { city: 'Dhabi', timeZoneId: '50', value: '4', label: '(GMT+04:00) Abu Dhabi, Muscat' },
    { city: 'Baku', timeZoneId: '51', value: '4', label: '(GMT+04:00) Baku' },
    { city: 'Yerevan', timeZoneId: '52', value: '4', label: '(GMT+04:00) Yerevan' },
    { city: 'Kabul', timeZoneId: '53', value: '4.5', label: '(GMT+04:30) Kabul' },
    { city: 'Yekaterinburg', timeZoneId: '54', value: '5', label: '(GMT+05:00) Yekaterinburg' },
    { city: 'Islamabad', timeZoneId: '55', value: '5', label: '(GMT+05:00) Islamabad, Karachi, Tashkent' },
    { city: 'Jayawardenapura', timeZoneId: '56', value: '5.5', label: '(GMT+05:30) Sri Jayawardenapura' },
    { city: 'Chennai', timeZoneId: '57', value: '5.5', label: '(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi' },
    { city: 'Kath', timeZoneId: '58', value: '5.75', label: '(GMT+05:45) Kathmandu' },
    { city: 'Almaty', timeZoneId: '59', value: '6', label: '(GMT+06:00) Almaty, Novosibirsk' },
    { city: 'Astana', timeZoneId: '60', value: '6', label: '(GMT+06:00) Astana, Dhaka' },
    { city: 'Yangon', timeZoneId: '61', value: '6.5', label: '(GMT+06:30) Yangon (Rangoon)' },
    { city: 'Jakarta', timeZoneId: '62', value: '7', label: '(GMT+07:00) Bangkok, Hanoi, Jakarta' },
    { city: 'Krasnoyarsk', timeZoneId: '63', value: '7', label: '(GMT+07:00) Krasnoyarsk' },
    { city: 'Hong', timeZoneId: '64', value: '8', label: '(GMT+08:00) Beijing, Chongqing, Hong Kong, Urumqi' },
    { city: 'Lumpur', timeZoneId: '65', value: '8', label: '(GMT+08:00) Kuala Lumpur, Singapore' },
    { city: 'Irkutsk', timeZoneId: '66', value: '8', label: '(GMT+08:00) Irkutsk, Ulaan Bataar' },
    { city: 'Perth', timeZoneId: '67', value: '8', label: '(GMT+08:00) Perth' },
    { city: 'Taipei', timeZoneId: '68', value: '8', label: '(GMT+08:00) Taipei' },
    { city: 'Osaka', timeZoneId: '69', value: '9', label: '(GMT+09:00) Osaka, Sapporo, Tokyo' },
    { city: 'Seoul', timeZoneId: '70', value: '9', label: '(GMT+09:00) Seoul' },
    { city: 'Yakutsk', timeZoneId: '71', value: '9', label: '(GMT+09:00) Yakutsk' },
    { city: 'Adelaide', timeZoneId: '72', value: '9.5', label: '(GMT+09:30) Adelaide' },
    { city: 'Darwin', timeZoneId: '73', value: '9.5', label: '(GMT+09:30) Darwin' },
    { city: 'Brisbane', timeZoneId: '74', value: '10', label: '(GMT+10:00) Brisbane' },
    { city: 'Canberra', timeZoneId: '75', value: '10', label: '(GMT+10:00) Canberra, Melbourne, Sydney' },
    { city: 'Hobart', timeZoneId: '76', value: '10', label: '(GMT+10:00) Hobart' },
    { city: 'Guam', timeZoneId: '77', value: '10', label: '(GMT+10:00) Guam, Port Moresby' },
    { city: 'Vladivostok', timeZoneId: '78', value: '10', label: '(GMT+10:00) Vladivostok' },
    { city: 'Magadan', timeZoneId: '79', value: '11', label: '(GMT+11:00) Magadan, Solomon Is., New Caledonia' },
    { city: 'Auckland', timeZoneId: '80', value: '12', label: '(GMT+12:00) Auckland, Wellington' },
    { city: 'Fiji', timeZoneId: '81', value: '12', label: '(GMT+12:00) Fiji, Kamchatka, Marshall Is.' },
];

const decodeTimezoneLabel = (tzStr) => {
    if (!tzStr || tzStr === '-100') return '';
    try {
        return tzStr.split('%')[1].replace('!', ':').replace(/\^/g, ',').replace(/_/g, ' ');
    } catch {
        return '';
    }
};

const resolveTimezoneValue = (tzStr) => {
    if (!tzStr || tzStr === '-100') return '-1';

    const tzLabel = decodeTimezoneLabel(tzStr);
    const matchedOption = TIMEZONE_OPTIONS.find(opt => opt.timeZoneId !== '-1' && opt.label === tzLabel);

    return matchedOption ? matchedOption.timeZoneId : '-1';
};

// The backend uses several different sentinel strings for "this was never
// configured" (etcd's own not-found marker '_1', plus placeholder-looking
// values like '1.X.X.X' or 'xxx.xxx.xxx.xxx'). Normalize all of them to a
// single human-readable "not set" instead of leaking the raw sentinel.
const NOT_SET_SENTINELS = ['_1', '-1', '1.x.x.x', 'xxx.xxx.xxx.xxx', 'not set'];
const displayValue = (val) => {
    if (val === null || val === undefined) return 'not set';
    const str = String(val).trim();
    if (!str || NOT_SET_SENTINELS.includes(str.toLowerCase())) return 'not set';
    return str;
};

const RunningNodes = ({ hosts, allHosts, selectedHostName, onSelect, onRefresh }) => {
    const [formData, setFormData] = useState({
        alias: '',
        ipaddr: '',
        ipaddrsubnet: 24,
        nmports: [],
        cmports: [],
        dports: [],
        iports: [],
        cluster: '',
        mgmtSub: '',
        tz: '-1',
        tzCity: '',
        tzLabel: '',
        ntp: '',
        dnsname: '',
        configured: false
    });
    const [isExpanded, setIsExpanded] = useState(true);
    const [availablePorts, setAvailablePorts] = useState([]);
    const [bondInfo, setBondInfo] = useState({ bNode: 'bond 1', bCluster: 'bond 2', bData: 'bond 3' });

    const tzRef = useRef(null);
    // The port groups as the select2 handlers must see them (they are bound once, so they must not read stale state).
    // Fields: nmports = Bond, dports = Data Port, cmports = Cluster Bond (dports/cmports are cluster-wide assignments);
    // iports is only read (its ports cannot be chosen in these fields) and is never sent.
    const portsRef = useRef({ nmports: [], cmports: [], dports: [], iports: [] });

    const selectedHostListItem = selectedHostName
        ? hosts.find(h => (h.name === selectedHostName || h.alias === selectedHostName))
        : null;

    // Resolve selected host safely whether allHosts is keyed by name, alias, or ids.
    const selectedHostFromAll = selectedHostName && allHosts
        ? (allHosts[selectedHostName] || Object.values(allHosts).find(h => h && (h.name === selectedHostName || h.alias === selectedHostName)))
        : null;

    // Derived state for the "selected" host object — always current server data
    const selectedHost = selectedHostFromAll || selectedHostListItem || null;

    const selectedHostIndex = selectedHostName
        ? hosts.findIndex(h => (h.name === selectedHostName || h.alias === selectedHostName))
        : -1;

    // Snapshot of original host data for change-detection on submit
    const [hostConfig, setHostConfig] = useState(null);

    // store new port groups (in the order the ports are offered) and the bond each group ends up in
    const setPortGroups = useCallback((groups, offered) => {
        const next = { ...portsRef.current, ...groups };
        next.cmports = orderPorts(next.cmports, offered);
        next.dports = orderPorts(next.dports, offered);
        portsRef.current = next;
        setFormData(prev => ({ ...prev, nmports: next.nmports, cmports: next.cmports, dports: next.dports }));
        setBondInfo(bondLabels(next.nmports, next.cmports, next.dports));
    }, []);

    // The port fields #nmports, #cmports, #dports with the legacy rules (dist/js/QNodes.js updatePortExclusivity):
    // selecting a port in one field merges every other field that now shares a port with it, removing a port from one
    // field removes it from the others too.
    const setupPortSelects = useCallback((offered) => {
        const $ = window.$;
        if (!$ || !$.fn.select2) return;
        const readAll = () => Object.fromEntries(PORT_GROUPS.map((k) => [k, $(`#${k}`).val() || []]));
        const writeAll = (next) => PORT_GROUPS.forEach((k) => {
            const $el = $(`#${k}`);
            if (!samePorts(next[k], $el.val() || [])) $el.val(next[k]).trigger('change.select2');
        });

        PORT_GROUPS.forEach((key) => {
            const $el = $(`#${key}`);
            $el.off('select2:select select2:unselect');
            $el.on('select2:select', () => {
                writeAll(applyGroupSelect(key, readAll()));
                setPortGroups(readAll(), offered);
            });
            $el.on('select2:unselect', (e) => {
                writeAll(applyGroupUnselect(key, readAll(), e.params.data.id));
                setPortGroups(readAll(), offered);
            });
        });
    }, [setPortGroups]);

    // Ensure form is blanked for new config entries when a host is selected
    useEffect(() => {
        if (!selectedHostName) {
            setFormData({
                alias: '', ipaddr: '', ipaddrsubnet: 24,
                nmports: [], cmports: [], dports: [], iports: [],
                cluster: '', mgmtSub: '', tz: '-1', tzCity: '', tzLabel: '',
                ntp: '', dnsname: '',
                configured: false
            });
            portsRef.current = { nmports: [], cmports: [], dports: [], iports: [] };
            setAvailablePorts([]);
            setHostConfig(null);
            return;
        }

        const host = selectedHost;
        if (!host) return;

        let parsedPorts = [];
        if (host.phy_ports && Array.isArray(host.phy_ports)) {
            parsedPorts = host.phy_ports.filter(p => p.trim() !== '').map(p => p.trim());
        } else if (host.ports && host.ports.length >= 1 && Array.isArray(host.ports[0])
            && typeof host.ports[0][1] === 'string') {
            parsedPorts = host.ports[0][1].split('/').map(p => p.trim());
        } else if (host.ports && typeof host.ports === 'string') {
            parsedPorts = host.ports.split('/').map(p => p.trim()).filter(p => p !== '');
        } else if (Array.isArray(host.ports)) {
            parsedPorts = host.ports;
        }

        // The cluster address comes as "ip/subnet" or as a bare "ip" (no subnet). Only a subnet that is actually there is
        // taken; otherwise the subnet box starts and stays empty (no default is filled in).
        const hostCluster = host.cluster || host.mgmt || '';
        const hostClusterParts = typeof hostCluster === 'string' ? hostCluster.split('/') : [];
        const hostClusterSubnet = hostClusterParts.length > 1 ? hostClusterParts[1].trim() : '';

        const ports = {
            nmports: parsePortList(host.nmports),
            cmports: parsePortList(host.cmports),
            dports: parsePortList(host.dports || host.dataport),
            iports: parsePortList(host.iports),
        };
        portsRef.current = ports;

        // Initialize the editable form from the selected host once.
        // Keep live refreshes from wiping in-progress edits.
        const newFormData = {
            // An unnamed node ("_1", "_2", ...) is left blank so the field shows the
            // default name as a placeholder instead of submitting the sentinel back.
            alias: /^_\d+$/.test(String(host.alias || '').trim()) ? '' : (host.alias || host.name || ''),
            // Address fields start blank and show the applied value as a placeholder,
            // so the box reads as "type a new value" rather than an editable copy.
            ipaddr: '',
            ipaddrsubnet: host.ipaddrsubnet || 24,
            ...ports,
            cluster: '',
            mgmtSub: hostClusterSubnet,
            tz: resolveTimezoneValue(host.tz),
            tzCity: '',
            tzLabel: '',
            ntp: '',
            dnsname: '',
            configured: host.configured === 'no'
        };

        setFormData(newFormData);
        setBondInfo(bondLabels(ports.nmports, ports.cmports, ports.dports));
        setAvailablePorts(parsedPorts);
        setHostConfig(JSON.parse(JSON.stringify(host)));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedHostName]);

    useEffect(() => {
        const $ = window.$;
        if (!$) return;

        if ($.fn.inputmask) {
            $(".ipaddress").inputmask({ alias: "ip", placeholder: "xxx.xxx.xxx.xxx", showMaskOnHover: false, showMaskOnFocus: true });
        }

        const select2Options = { theme: 'bootstrap4', width: '100%' };
        if ($.fn.select2) {
            $(tzRef.current).select2(select2Options).on('change', (e) => {
                const value = $(e.target).val();
                setFormData(prev => ({ ...prev, tz: value }));
            });
        }

        return () => {
            if ($.fn.select2) {
                try {
                    if ($(tzRef.current).hasClass("select2-hidden-accessible")) {
                        $(tzRef.current).select2('destroy');
                    }
                } catch (e) { /* ignore */ }
            }
        };
    }, []);

    useEffect(() => {
        const $ = window.$;
        if (!$ || !$.fn.select2) return;

        // legacy refreshIportsAvailability: a port used by the internet ports cannot be chosen in the port fields
        const internetPorts = new Set(portsRef.current.iports);
        const portData = availablePorts.map(p => (internetPorts.has(p)
            ? { id: p, text: p + ' (Internet ports)', disabled: true }
            : { id: p, text: p }));
        // A saved port (Bond, Cluster Bond or Data Port) that this node does not offer is added as a marked choice, so
        // select2 keeps it selected instead of dropping it (and a legacy merge cannot drop it either); it is sent back
        // as it was. Nothing is put in its place; the user can remove it.
        const { nmports: savedNm, cmports: savedCm, dports: savedD } = portsRef.current;
        [...new Set([...savedNm, ...savedCm, ...savedD])]
            .filter(p => !availablePorts.includes(p))
            .forEach(p => portData.push({ id: p, text: p + ' (not available on this node)' }));

        const selects = PORT_GROUPS.map((key) => [key, $(`#${key}`)]);
        selects.forEach(([key, $el]) => {
            try {
                if ($el.hasClass("select2-hidden-accessible")) {
                    $el.select2('destroy');
                }
            } catch (e) { /* ignore */ }
            $el.empty();
            // each select2 gets its own copy: it adds properties to the data objects
            $el.select2({ data: portData.map(o => ({ ...o })), placeholder: 'Select ports', width: '100%', theme: 'bootstrap4' });
            $el.val(portsRef.current[key]).trigger('change.select2');
        });

        setupPortSelects(availablePorts);
        $(tzRef.current).val(formData.tz).trigger('change.select2');

        return () => {
            selects.forEach(([, $el]) => {
                try {
                    $el.off('select2:select select2:unselect');
                    if ($el.hasClass("select2-hidden-accessible")) {
                        $el.select2('destroy');
                    }
                } catch (e) { /* ignore */ }
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [availablePorts]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    // the applied cluster address: "ip/subnet", or a bare "ip" when the API gave no subnet
    const appliedClusterParts = String(hostConfig?.cluster || hostConfig?.mgmt || '').split('/');
    const appliedClusterIp = appliedClusterParts[0].trim();
    const appliedClusterSub = appliedClusterParts.length > 1 ? appliedClusterParts[1].trim() : '';

    // '' when the cluster subnet is fine, otherwise the message. A new cluster address needs a subnet; none is filled
    // in for the user. Valid: 8, 16, 24, 32 (the subnet field's values) or the subnet the API gave.
    const clusterSubnetProblem = (clusterIp, subnet) => {
        const ip = String(clusterIp ?? '').trim();
        const sub = String(subnet ?? '').trim();
        if (ip === '' || ipError(ip) !== '') return '';
        if (sub === '') return ip !== appliedClusterIp ? 'Choose the subnet for the new cluster address' : '';
        if (SUBNET_VALUES.includes(Number(sub)) || sub === appliedClusterSub) return '';
        return `Invalid subnet: use ${SUBNET_VALUES.join(', ')}`;
    };
    const clusterSubnetError = clusterSubnetProblem(formData.cluster, formData.mgmtSub);

    // any of the address fields holds something that is not a valid address -> Update stays disabled
    // (NTP: an IPv4 address or a hostname; DNS: an IPv4 address only; a new cluster address needs a subnet)
    const hasNetError = [
        ipError(formData.ipaddr), ipError(formData.cluster), clusterSubnetError, hostOrIpError(formData.ntp), ipError(formData.dnsname),
    ].some(Boolean);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedHost || !hostConfig) {
            console.warn("Submit aborted: No host or host config.", { selectedHost, hostConfig });
            return;
        }

        const $ = window.$;

        const looksLikeMaskPlaceholder = (s) => {
            if (s == null) return true;
            const v = String(s);
            if (v.trim() === '') return true;
            if (v.includes('_')) return true;
            return false;
        };

        const readField = (selector, fallback) => {
            const dom = $ ? ($(selector).val() ?? '') : '';
            const val = (dom !== '' ? dom : (fallback ?? ''));
            return String(val);
        };

        const actAlias = readField('#BoxName', formData.alias);
        const actIpaddr = readField('#IPAddress', formData.ipaddr);
        const actIpaddrsubnet = readField('#ipaddrsubnet', formData.ipaddrsubnet);
        const actCluster = readField('#Mgmt', formData.cluster);
        const actMgmtSub = readField('#MgmtSub', formData.mgmtSub);
        const actNtp = readField('#NTP', formData.ntp).trim();
        const actDnsname = readField('#DNSname', formData.dnsname);

        const netProblem = [
            ipError(actIpaddr), ipError(actCluster), clusterSubnetProblem(actCluster, actMgmtSub), hostOrIpError(actNtp), ipError(actDnsname),
        ].find(Boolean);
        if (netProblem) {
            console.warn('Submit aborted:', netProblem);
            return;
        }

        // the port fields: Bond = #nmports, Cluster Bond = #cmports, Data Port = #dports (iports is never sent)
        const currentNmports = $ ? ($('#nmports').val() || []) : formData.nmports;
        const currentCmports = $ ? ($('#cmports').val() || []) : portsRef.current.cmports;
        const currentDports = $ ? ($('#dports').val() || []) : portsRef.current.dports;

        let tochange = 0;
        const hostsubmit = {};

        // alias
        if (actAlias.length > 3 && !looksLikeMaskPlaceholder(actAlias) && actAlias !== hostConfig.alias) {
            hostsubmit.alias = actAlias;
            tochange = 1;
        }

        // ipaddr / subnet
        if (actIpaddr.length > 3 && !actIpaddr.includes('_') && actIpaddr !== hostConfig.ipaddr) {
            hostsubmit.ipaddr = actIpaddr;
            hostsubmit.ipaddrsubnet = actIpaddrsubnet;
            tochange = 1;
        }
        if (String(actIpaddrsubnet) !== String(hostConfig.ipaddrsubnet)) {
            if (actIpaddr.length > 3 && !actIpaddr.includes('_')) {
                hostsubmit.ipaddr = actIpaddr;
                hostsubmit.ipaddrsubnet = actIpaddrsubnet;
                tochange = 1;
            }
        }

        // ports (legacy rule: a group is sent when it is not empty and differs from the applied value; iports is never sent)
        const portChecks = [
            { key: 'nmports', current: currentNmports, applied: hostConfig.nmports },
            { key: 'cmports', current: currentCmports, applied: hostConfig.cmports },
            { key: 'dports', current: currentDports, applied: hostConfig.dports || hostConfig.dataport },
        ];
        portChecks.forEach(({ key, current, applied }) => {
            const value = portGroupToSend(current || [], applied);
            if (value !== null) {
                hostsubmit[key] = value;
                tochange = 1;
            }
        });

        // cluster: sent as "ip/subnet" when the address or the subnet differs from the applied one. The subnet is never
        // filled in: a new address without a subnet was stopped above; the same address with an empty subnet is not sent.
        if (actCluster.length > 3 && !actCluster.includes('_')) {
            const clusterSub = actMgmtSub.trim();
            if (clusterSub !== '' && (actCluster !== appliedClusterIp || clusterSub !== appliedClusterSub)) {
                hostsubmit.cluster = actCluster + '/' + clusterSub;
                tochange = 1;
            }
        }

        // timezone
        if (formData.tz !== '-1') {
            let tzflag = 0;
            const selectedTzOption = TIMEZONE_OPTIONS.find(opt => opt.timeZoneId === formData.tz && opt.timeZoneId !== '-1');
            if (selectedTzOption) {
                try {
                    const currentTzText = decodeTimezoneLabel(hostConfig.tz);
                    if (selectedTzOption.label !== currentTzText) tzflag = 1;
                } catch { tzflag = 1; }
                if (tzflag > 0) {
                    const encodedText = selectedTzOption.label
                        .split(' ').join('_')
                        .split(',').join('^')
                        .split(':').join('!');
                    hostsubmit.tz = selectedTzOption.city + '%' + encodedText;
                    tochange = 1;
                }
            }
        }

        // ntp: one field, any valid IPv4 address or hostname (validated above; no minimum length)
        if (actNtp !== '' && actNtp !== hostConfig.ntp) {
            hostsubmit.ntp = actNtp;
            tochange = 1;
        }

        // DNS (IPv4 only). The backend reads dnssearch whenever dnsname is sent (Hostconfig.config), and an empty
        // dnssearch keeps the applied search domain, so it is sent empty: the Search field is gone, its value is kept.
        if (actDnsname.length > 3 && !actDnsname.includes('_') && actDnsname !== (hostConfig.dnsname || '')) {
            hostsubmit.dnsname = actDnsname;
            hostsubmit.dnssearch = '';
            tochange = 1;
        }

        // configured
        if (formData.configured === false && hostConfig.configured === 'no') {
            hostsubmit.configured = 'yes';
            tochange = 1;
        }
        if (formData.configured === true && hostConfig.configured !== 'no') {
            hostsubmit.configured = 'no';
            tochange = 1;
        }

        if (tochange > 0) {
            hostsubmit.id = selectedHostIndex;
            hostsubmit.user = 'mezo';
            hostsubmit.name = selectedHostName;
            try {
                await configHost(hostsubmit);
                onRefresh();
            } catch (err) {
                console.error("Failed to update node", err);
            }
        } else {
            console.log("No changes detected; nothing sent.");
        }
    };

    const displayTZ = (tzStr) => {
        const decoded = decodeTimezoneLabel(tzStr);
        return decoded || 'not set';
    };

    // The backend stores "_1", "_2", ... as the placeholder alias for an unnamed node.
    const displayName = (alias) => {
        const val = String(alias || '').trim();
        return /^_\d+$/.test(val) ? `Node${val}` : val;
    };

    const badgeClass = 'px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wide truncate max-w-[11rem]';
    // NTP / DNS values (host names) are shown exactly as stored, not upper-cased
    const badgeValueClass = 'px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold tracking-wide truncate max-w-[11rem]';
    const badgeInvalidClass = 'px-2 py-0.5 rounded-full bg-warning-50 text-warning-700 text-[10px] font-bold tracking-wide truncate max-w-[11rem]';
    const inputClass = 'border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none text-gray-700 disabled:bg-gray-50 disabled:text-gray-400 runningnodes';

    const ntpError = hostOrIpError(formData.ntp);

    // saved ports this node does not offer (kept, see the select2 setup)
    const unavailablePorts = (list) => list.filter(p => !availablePorts.includes(p));

    // the applied DNS server is shown as it is; when it is not an IPv4 address (allowed before) it is marked, never replaced
    const appliedDns = selectedHost ? displayValue(hostConfig?.dnsname) : 'not set';
    const dnsAppliedInvalid = appliedDns !== 'not set' && ipError(appliedDns) !== '';

    // legacy submit rule: an emptied port field is not sent, so its saved ports stay; say so under the field
    const emptiedNote = (current, applied) => {
        const appliedList = parsePortList(applied);
        return selectedHost && current.length === 0 && appliedList.length > 0
            ? `Empty fields are not sent: the saved ports (${parsePortDisplay(appliedList)}) stay.`
            : '';
    };

    // one port field (select2 multi-select). Bond = nmports; Data Port = dports and Cluster Bond = cmports, which are
    // cluster-wide assignments and are marked as such.
    const renderPortField = ({ key, label, applied, bond, bondId, clusterWide }) => {
        const unavailable = unavailablePorts(formData[key]);
        const emptied = hostConfig ? emptiedNote(formData[key], applied) : '';
        return (
            <div className="space-y-2 w-72">
                <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 min-w-0">
                        <label htmlFor={key} className="text-sm font-semibold text-gray-700 whitespace-nowrap">{label}</label>
                        {clusterWide && (
                            <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap" title="Cluster-wide assignment, not a per-node setting">Cluster-wide</span>
                        )}
                    </span>
                    <span className="flex items-center gap-2 min-w-0">
                        <span id={`c${bondId}`} className={badgeClass}>{selectedHost ? (parsePortDisplay(applied) || 'not set') : 'select a node...'}</span>
                        <span id={`b${bondId}`} className={`${badgeClass} shrink-0`}>{bond}</span>
                    </span>
                </div>
                {/* own wrapper: select2 adds its markup next to the <select>, away from the React-rendered notes */}
                <div className="w-full">
                    <select className="select2 multiple w-full runningnodes" multiple="multiple" id={key} name={key} data-placeholder="Select ports" disabled={!selectedHost}>
                    </select>
                </div>
                {selectedHost && unavailable.length > 0 && (
                    <p id={`${key}Unavailable`} className="text-[11px] font-medium leading-snug text-warning-700">Saved ports not available on this node: {parsePortDisplay(unavailable)}. They are kept unless you remove them.</p>
                )}
                {emptied && <p id={`${key}Emptied`} className="text-[11px] font-medium leading-snug text-warning-700">{emptied}</p>}
            </div>
        );
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300 relative">
            <div className="absolute top-0 bottom-0 left-0 w-1 bg-emerald-500"></div>
            {/* Header */}
            <div
                className="px-6 py-4 border-b border-gray-100 flex justify-between items-center cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <button className={`text-gray-400 hover:text-emerald-600 transition-all duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                        <ChevronDown size={20} />
                    </button>
                    <h3 className="text-lg font-semibold text-gray-800">Running Nodes</h3>
                </div>
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); getAllHostConfigs(); }}
                    className="hidden sm:block bg-white border border-gray-200 text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 font-medium text-sm px-4 py-2 rounded-lg shadow-sm transition-all"
                >
                    Download all configs
                </button>
            </div>

            {isExpanded && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    {/* Nodes Grid */}
                    <div className="p-3 bg-gray-50/50 border-b border-gray-100">
                        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3" id="hostsready">
                            {hosts.map((host, hostIdx) => {
                                const hostName = host.name || host.alias;
                                return (
                                    <div key={hostName} data-wizard-id={hostIdx === 0 ? 'node-tile' : undefined}>
                                        <ServerNode
                                            name={nodeLabel(host, allHosts)}
                                            ip={host.ip || host.ipaddr}
                                            state="up"
                                            onClick={() => onSelect(hostName)}
                                            selected={selectedHostName === hostName}
                                        />
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Config Form */}
                    <div className="p-6" id="runninghosts">
                        <form onSubmit={handleSubmit} className="space-y-6 hostform">

                            {/* Node Specifications: Node Name, Node Address, Bond, Data Port, Cluster Bond */}
                            <section className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wide text-gray-500">Node Specifications</h4>
                                <div className="flex flex-wrap items-start gap-x-6 gap-y-6">
                                    <div className="space-y-2 w-fit">
                                        <div className="flex items-center justify-between gap-3">
                                            <label htmlFor="BoxName" className="text-sm font-semibold text-gray-700 whitespace-nowrap">Node Name</label>
                                            <span id="cBoxName" className={badgeClass}>{selectedHost ? displayName(hostConfig?.alias) : 'select a node...'}</span>
                                        </div>
                                        <input
                                            type="text"
                                            className={`w-56 px-3 py-2 ${inputClass}`}
                                            id="BoxName"
                                            name="alias"
                                            value={formData.alias}
                                            onChange={handleChange}
                                            disabled={!selectedHost}
                                            placeholder={(selectedHost && displayName(hostConfig?.alias)) || 'Node Name'}
                                        />
                                    </div>

                                    <div className="space-y-2 w-fit">
                                        <div className="flex items-center justify-between gap-3">
                                            <label htmlFor="IPAddress" className="text-sm font-semibold text-gray-700 whitespace-nowrap">Node Address</label>
                                            <span id="cIPAddress" className={badgeClass}>{selectedHost ? (hostConfig?.ipaddr ? `${displayValue(hostConfig.ipaddr)}/${hostConfig.ipaddrsubnet || '24'}` : 'not set') : 'select a node...'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 flex-nowrap">
                                            <IpInput
                                                className={`w-36 shrink-0 px-2 py-2 ${inputClass}`}
                                                id="IPAddress"
                                                name="ipaddr"
                                                value={formData.ipaddr}
                                                onChange={handleChange}
                                                disabled={!selectedHost}
                                            />
                                            <SubnetInput
                                                className={`w-16 shrink-0 px-2 py-2 ${inputClass}`}
                                                id="ipaddrsubnet"
                                                name="ipaddrsubnet"
                                                value={formData.ipaddrsubnet}
                                                onChange={handleChange}
                                                disabled={!selectedHost}
                                            />
                                        </div>
                                    </div>

                                    {/* Bond = nmports ("bond 1"); Data Port = dports and Cluster Bond = cmports (cluster-wide) */}
                                    {renderPortField({ key: 'nmports', label: 'Bond', applied: hostConfig?.nmports, bond: bondInfo.bNode, bondId: 'Node' })}
                                    {renderPortField({ key: 'dports', label: 'Data Port', applied: hostConfig?.dports || hostConfig?.dataport, bond: bondInfo.bData, bondId: 'Data', clusterWide: true })}
                                    {renderPortField({ key: 'cmports', label: 'Cluster Bond', applied: hostConfig?.cmports, bond: bondInfo.bCluster, bondId: 'Cluster', clusterWide: true })}
                                </div>
                            </section>

                            {/* Common Cluster Specifications: Cluster Address, Time Zone, NTP Server, DNS Server */}
                            <section className="space-y-4 border-t border-gray-100 pt-6">
                                <div>
                                    <h4 className="text-base font-bold text-gray-900">Common Cluster Specifications</h4>
                                    <p className="mt-1 text-[11px] text-gray-500">These settings apply to all nodes of the cluster.</p>
                                </div>
                                <div className="flex flex-wrap items-start gap-x-6 gap-y-6">
                                    <div className="space-y-2 w-fit">
                                        <div className="flex items-center justify-between gap-3">
                                            <label htmlFor="Mgmt" className="text-sm font-semibold text-gray-700 whitespace-nowrap">Cluster Address</label>
                                            <span id="cMgmt" className={badgeClass}>{selectedHost ? displayValue(hostConfig?.cluster) : 'select a node...'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 flex-nowrap">
                                            <IpInput
                                                className={`w-36 shrink-0 px-2 py-2 ${inputClass}`}
                                                id="Mgmt"
                                                name="cluster"
                                                value={formData.cluster}
                                                onChange={handleChange}
                                                disabled={!selectedHost}
                                            />
                                            <SubnetInput
                                                allowEmpty
                                                placeholder="/?"
                                                title={clusterSubnetError || undefined}
                                                aria-invalid={clusterSubnetError ? 'true' : undefined}
                                                className={`w-16 shrink-0 px-2 py-2 ${inputClass} ${clusterSubnetError ? '!border-danger-500 focus:!border-danger-600 focus:!ring-danger-100' : ''}`}
                                                id="MgmtSub"
                                                name="mgmtSub"
                                                value={formData.mgmtSub}
                                                onChange={handleChange}
                                                disabled={!selectedHost}
                                            />
                                        </div>
                                        {clusterSubnetError ? <p id="clusterSubnetError" className="mt-0.5 max-w-[14rem] text-[11px] font-medium leading-tight text-danger-600">{clusterSubnetError}</p> : null}
                                    </div>

                                    <div className="space-y-2 w-fit">
                                        <div className="flex items-center justify-between gap-3">
                                            <label htmlFor="TZ" className="text-sm font-semibold text-gray-700 whitespace-nowrap">Time Zone</label>
                                            <span id="cTZ" className={badgeClass}>{selectedHost ? displayTZ(hostConfig?.tz) : 'select a node...'}</span>
                                        </div>
                                        <div className="w-56 shrink-0">
                                            <select ref={tzRef} className="select2 w-full runningnodes" id="TZ" name="tz" disabled={!selectedHost}>
                                                {TIMEZONE_OPTIONS.map(opt => (
                                                    <option
                                                        key={opt.timeZoneId}
                                                        value={opt.timeZoneId}
                                                        data-city={opt.city}
                                                        data-gmt={opt.value}
                                                    >
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2 w-fit">
                                        <div className="flex items-center justify-between gap-3">
                                            <label htmlFor="NTP" className="text-sm font-semibold text-gray-700 whitespace-nowrap">NTP Server</label>
                                            <span id="cNTP" className={badgeValueClass}>{selectedHost ? displayValue(hostConfig?.ntp) : 'select a node...'}</span>
                                        </div>
                                        <div className="w-56">
                                            <input
                                                type="text"
                                                autoComplete="off"
                                                spellCheck={false}
                                                placeholder="IP address or hostname"
                                                title={ntpError || undefined}
                                                aria-invalid={ntpError ? 'true' : undefined}
                                                className={`w-56 px-2 py-2 ${inputClass} ${ntpError ? '!border-danger-500 focus:!border-danger-600 focus:!ring-danger-100' : ''}`}
                                                id="NTP"
                                                name="ntp"
                                                value={formData.ntp}
                                                onChange={handleChange}
                                                disabled={!selectedHost}
                                            />
                                            {ntpError ? <p className="mt-0.5 text-[11px] font-medium leading-tight text-danger-600">{ntpError}</p> : null}
                                        </div>
                                    </div>

                                    <div className="space-y-2 w-fit">
                                        <div className="flex items-center justify-between gap-3">
                                            <label htmlFor="DNSname" className="text-sm font-semibold text-gray-700 whitespace-nowrap">DNS Server</label>
                                            <span id="cDNS" className={dnsAppliedInvalid ? badgeInvalidClass : badgeValueClass} title={dnsAppliedInvalid ? 'Not an IPv4 address' : undefined}>{selectedHost ? displayValue(hostConfig?.dnsname) : 'select a node...'}</span>
                                        </div>
                                        <IpInput
                                            center={false}
                                            wrapperClassName="w-56"
                                            className={`w-56 px-2 py-2 ${inputClass}`}
                                            id="DNSname"
                                            name="dnsname"
                                            value={formData.dnsname}
                                            onChange={handleChange}
                                            disabled={!selectedHost}
                                        />
                                        {dnsAppliedInvalid && (
                                            <p id="dnsAppliedInvalid" className="max-w-[14rem] text-[11px] font-medium leading-tight text-warning-700">
                                                The current value is not an IPv4 address. It stays as it is unless you enter an IPv4 address here.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>

                            {/* Actions */}
                            <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-between items-center border-t border-gray-100 mt-6">
                                <Button
                                    type="submit"
                                    id="readysubmit"
                                    disabled={!selectedHost || hasNetError}
                                    bgColor="bg-emerald-600"
                                    onClick={handleSubmit}
                                >
                                    Update Node
                                </Button>

                                <button
                                    type="button"
                                    id="getConfig"
                                    onClick={(e) => { e.stopPropagation(); getHostConfig(selectedHostName); }}
                                    disabled={!selectedHost}
                                    className={`
                                        w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium transition-all duration-200 border
                                        ${!selectedHost
                                            ? 'border-gray-100 text-gray-300 cursor-not-allowed'
                                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-emerald-600'
                                        }
                                    `}
                                >
                                    Download Config
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper: display port values from server data (handles string or array)
function parsePortDisplay(val) {
    if (!val) return '';
    if (typeof val === 'string') return val.split(',').map(s => s.trim()).join(', ');
    if (Array.isArray(val)) return val.join(', ');
    return String(val);
}

export default RunningNodes;
