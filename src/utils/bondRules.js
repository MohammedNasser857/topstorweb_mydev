// The port rules of the Node Config form, ported from the legacy page (dist/js/QNodes.js, git 03812e7a:
// updatePortExclusivity, refreshIportsAvailability, updateBondInfo, #readysubmit). Pure functions on arrays of port
// names, so the form and a test can use them alike.
//
//   nmports  node network ports     (bond 1)
//   cmports  cluster network ports  (bond 1 when equal to nmports, else bond 2)
//   dports   data network ports     (bond 1 / bond 2 when equal to nmports / cmports, else bond 3)
//   iports   internet ports: no port of nmports/cmports/dports may be one of them (and the other way round)
//
// The form shows nmports (Bond), dports (Data Port) and cmports (Cluster Bond); iports is only read, never sent.
// cmports and dports are cluster-wide assignments, not independent per-node values.

// "eth0,eth1" or ['eth0', 'eth1'] -> ['eth0', 'eth1'] (empty parts dropped)
export const parsePortList = (value) => {
    if (Array.isArray(value)) return value.map((p) => String(p).trim()).filter((p) => p !== '');
    if (typeof value === 'string') return value.split(',').map((p) => p.trim()).filter((p) => p !== '');
    return [];
};

const portsKey = (list) => [...list].sort().join(',');

// same ports, in any order
export const samePorts = (a, b) => portsKey(a) === portsKey(b);

// the list in the order of `reference` (the order the ports are offered in); ports not in it keep their order at the end
export const orderPorts = (list, reference) => {
    const at = (p) => {
        const i = reference.indexOf(p);
        return i === -1 ? reference.length : i;
    };
    return [...list].map((p, i) => [p, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(([p]) => p);
};

export const PORT_GROUPS = ['nmports', 'cmports', 'dports'];

const copyGroups = (groups) => Object.fromEntries(PORT_GROUPS.map((k) => [k, [...(groups[k] || [])]]));

// A port was selected in group `key` (`groups[key]` already holds the new port). Legacy rule: every other group (in the
// order nmports, cmports, dports) that now shares a port with it becomes the union of both; the selected group becomes
// that union too when it grew. As in legacy, the union is taken with the group as it was right after the selection.
export const applyGroupSelect = (key, groups) => {
    const current = [...(groups[key] || [])];
    const next = copyGroups(groups);
    PORT_GROUPS.forEach((other) => {
        if (other === key) return;
        const otherVals = next[other];
        if (current.some((p) => otherVals.includes(p))) {
            const union = [...new Set([...current, ...otherVals])];
            next[other] = union;
            if (union.length !== current.length) next[key] = union;
        }
    });
    return next;
};

// A port was removed from group `key` (`groups[key]` no longer holds it). Legacy rule: it is removed from the other groups too.
export const applyGroupUnselect = (key, groups, removed) => {
    const next = copyGroups(groups);
    PORT_GROUPS.forEach((other) => {
        if (other !== key) next[other] = next[other].filter((p) => p !== removed);
    });
    return next;
};

// the bond each group ends up in (legacy updateBondInfo)
export const bondLabels = (nm, cm, d) => {
    const nmVal = portsKey(nm);
    const cmVal = portsKey(cm);
    const dVal = portsKey(d);
    const bCluster = cmVal === nmVal && cmVal !== '' ? 'bond 1' : 'bond 2';
    let bData;
    if (dVal === nmVal && dVal !== '') bData = 'bond 1';
    else if (dVal === cmVal && dVal !== '') bData = 'bond 2';
    else bData = 'bond 3';
    return { bNode: 'bond 1', bCluster, bData };
};

// legacy submit rule for a group: sent only when it is not empty and differs from the applied value
export const portGroupToSend = (current, applied) =>
    current.length > 0 && !samePorts(current, parsePortList(applied)) ? current.join(',') : null;
