import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  Copy,
  Flame,
  Heart,
  LogOut,
  Play,
  Plus,
  Sparkles,
  ThumbsDown,
  Users,
} from 'lucide-react';
import PortalLayout from '../components/layout/PortalLayout';
import { Badge, Button, Card, CardDescription, CardHeader, CardTitle, Input, SkeletonCard } from '../components/ui';
import * as craveMatchService from '../services/craveMatchService';
import { getSocket } from '../services/socketClient';
import { formatINR } from '../utils/formatters';
import { useToast } from '../hooks/useToast';

export default function CraveMatchPage() {
  const { roomCode: routeRoomCode } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useSelector((state) => state.auth);

  const [joinCode, setJoinCode] = useState('');
  const [roomState, setRoomState] = useState(null);
  const [loading, setLoading] = useState(Boolean(routeRoomCode));
  const [quantities, setQuantities] = useState({});

  const loadRoom = useCallback(
    async (code) => {
      if (!code) return;
      setLoading(true);
      try {
        const data = await craveMatchService.getRoom(code);
        setRoomState(data);
      } catch (err) {
        toast.error('Room Error', err.message);
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    if (!routeRoomCode) {
      setRoomState(null);
      setLoading(false);
      return;
    }

    craveMatchService
      .joinRoom(routeRoomCode)
      .then((data) => setRoomState(data))
      .catch((err) => toast.error('Could not join room', err.message))
      .finally(() => setLoading(false));

    const socket = getSocket();
    if (!socket) return undefined;

    socket.emit('crave_match:join', routeRoomCode);
    const handleSync = () => loadRoom(routeRoomCode);
    const handleConverted = (payload) => {
      toast.success('Group Order Placed!', `Order ${payload.orderNumber} created.`);
      loadRoom(routeRoomCode);
    };

    socket.on('crave_match:updated', handleSync);
    socket.on('crave_match:swipe', handleSync);
    socket.on('crave_match:matched', handleSync);
    socket.on('crave_match:converted', handleConverted);

    return () => {
      socket.emit('crave_match:leave', routeRoomCode);
      socket.off('crave_match:updated', handleSync);
      socket.off('crave_match:swipe', handleSync);
      socket.off('crave_match:matched', handleSync);
      socket.off('crave_match:converted', handleConverted);
    };
  }, [routeRoomCode, loadRoom, toast]);

  const handleCreateRoom = async () => {
    try {
      const data = await craveMatchService.createRoom();
      toast.success('Room Created', `Share code ${data.room.roomCode} with friends.`);
      navigate(`/crave-match/${data.room.roomCode}`);
    } catch (err) {
      toast.error('Create Failed', err.message);
    }
  };

  const handleJoinByCode = (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    navigate(`/crave-match/${joinCode.trim().toUpperCase()}`);
  };

  const copyInviteLink = async () => {
    const link = `${window.location.origin}/crave-match/${roomState.room.roomCode}`;
    await navigator.clipboard.writeText(link);
    toast.success('Invite Link Copied', link);
  };

  if (!routeRoomCode) {
    return (
      <PortalLayout portal="student">
        <div className="mx-auto max-w-2xl space-y-6">
          <section className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-[#F0E5DE] bg-white p-6 shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-[#FFEDE3]" />
            <div className="relative">
              <Badge variant="orange" dot>
                Real-Time Group Swiping
              </Badge>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
                Crave-Match Rooms
              </h1>
              <p className="mt-2 text-sm text-[#777777]">
                Start a room (2–10 friends), swipe dishes together in real time, and split the bill
                fairly.
              </p>
              <Button className="mt-5" leftIcon={Plus} onClick={handleCreateRoom}>
                Create Crave-Match Room
              </Button>
            </div>
          </section>

          <Card className="animate-fade-in-up stagger-1">
            <CardHeader>
              <div>
                <CardTitle>Join an Existing Room</CardTitle>
                <CardDescription>Enter the room code shared by your hostel group</CardDescription>
              </div>
            </CardHeader>
            <form onSubmit={handleJoinByCode} className="flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="e.g. CM-IITD-01"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
              />
              <Button type="submit" className="shrink-0">
                Join Room
              </Button>
            </form>
          </Card>
        </div>
      </PortalLayout>
    );
  }

  if (loading) {
    return (
      <PortalLayout portal="student">
        <SkeletonCard />
      </PortalLayout>
    );
  }

  if (!roomState?.room) {
    return (
      <PortalLayout portal="student">
        <Card>
          <p className="text-sm text-slate-600">Room not found or expired.</p>
          <Button className="mt-4" onClick={() => navigate('/crave-match')}>
            Back to Crave-Match
          </Button>
        </Card>
      </PortalLayout>
    );
  }

  const { room, participants, deck, mySwipedFoodIds, splitSummary } = roomState;
  const isHost = room.hostUserId?._id === user?._id || room.hostUserId === user?._id;
  const me = participants.find((p) => (p.userId?._id || p.userId) === user?._id);
  const readyCount = participants.filter((p) => p.isReady).length;
  const nextDish = deck.find((d) => !mySwipedFoodIds.includes(d._id));

  const handleSwipe = async (direction) => {
    if (!nextDish) return;
    try {
      const data = await craveMatchService.submitSwipe(room.roomCode, nextDish._id, direction);
      setRoomState(data);
    } catch (err) {
      toast.error('Swipe Error', err.message);
    }
  };

  const handleConfirmItems = async () => {
    const selectedItems = (room.matchedFoodItemIds || [])
      .map((dish) => ({ foodItemId: dish._id, qty: quantities[dish._id] || 0 }))
      .filter((i) => i.qty > 0);

    try {
      const data = await craveMatchService.confirmItems(room.roomCode, selectedItems);
      setRoomState(data);
      toast.success('Items Confirmed', 'Your share is locked into the group cart.');
    } catch (err) {
      toast.error('Confirm Failed', err.message);
    }
  };

  const handleCheckout = async () => {
    try {
      const res = await craveMatchService.checkoutRoom(room.roomCode);
      toast.success('Group Order Placed!', `Order ${res.order.orderNumber} created.`);
      await loadRoom(room.roomCode);
    } catch (err) {
      toast.error('Checkout Failed', err.message);
    }
  };

  return (
    <PortalLayout portal="student">
      <div className="space-y-6 animate-fade-in-up">
        <Card className="bg-[#0F172A] text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="orange" dot>
                  {room.roomCode}
                </Badge>
                <Badge variant={room.status === 'CONVERTED' ? 'emerald' : 'amber'}>
                  {room.status}
                </Badge>
                {room.matchType && room.matchType !== 'NONE' && (
                  <Badge variant="emerald">{room.matchType}</Badge>
                )}
              </div>
              <h1 className="mt-2 text-xl font-extrabold sm:text-2xl">
                Host: {room.hostUserId?.name || 'Student'}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" leftIcon={Copy} onClick={copyInviteLink}>
                Copy Invite
              </Button>
              <Button
                size="sm"
                variant="danger"
                leftIcon={LogOut}
                onClick={async () => {
                  await craveMatchService.leaveRoom(room.roomCode);
                  navigate('/crave-match');
                }}
              >
                Leave
              </Button>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#FC8019]" />
                  Participants ({participants.length}/10)
                </CardTitle>
                <CardDescription>{readyCount} ready (min 2 to start)</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-2">
              {participants.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-800">
                    {p.userId?.name} {p.role === 'HOST' ? '(Host)' : ''}
                  </span>
                  <div className="flex gap-1.5">
                    <Badge variant={p.isReady ? 'emerald' : 'amber'}>
                      {p.isReady ? 'Ready' : 'Waiting'}
                    </Badge>
                    {p.isConfirmed && <Badge variant="orange">Confirmed</Badge>}
                  </div>
                </div>
              ))}
            </div>

            {room.status === 'WAITING' && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const data = await craveMatchService.toggleReady(room.roomCode, !me?.isReady);
                    setRoomState(data);
                  }}
                >
                  {me?.isReady ? 'Set Waiting' : 'Mark Ready'}
                </Button>
                {isHost && (
                  <Button
                    size="sm"
                    leftIcon={Play}
                    onClick={async () => {
                      try {
                        const data = await craveMatchService.startSwiping(room.roomCode);
                        setRoomState(data);
                      } catch (err) {
                        toast.error('Cannot Start', err.message);
                      }
                    }}
                  >
                    Start Swiping
                  </Button>
                )}
              </div>
            )}
          </Card>

          <Card className="lg:col-span-2">
            {room.status === 'SWIPING' && nextDish ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="orange">
                    Swipe {mySwipedFoodIds.length + 1} of {deck.length}
                  </Badge>
                  {isHost && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        const data = await craveMatchService.finalizeTieBreaker(room.roomCode);
                        setRoomState(data);
                      }}
                    >
                      Compute Matches / Tie-Breaker
                    </Button>
                  )}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <h2 className="text-xl font-extrabold text-slate-900">{nextDish.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{nextDish.restaurantId?.name}</p>
                  <p className="mt-2 text-sm text-slate-700">{nextDish.description}</p>
                  <p className="mt-4 text-lg font-extrabold text-[#FC8019]">
                    {formatINR(nextDish.price)}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Button variant="danger" leftIcon={ThumbsDown} onClick={() => handleSwipe('DISLIKE')}>
                    Dislike
                  </Button>
                  <Button variant="emerald" leftIcon={Heart} onClick={() => handleSwipe('LIKE')}>
                    Like
                  </Button>
                  <Button variant="primary" leftIcon={Flame} onClick={() => handleSwipe('SUPER_LIKE')}>
                    Super Like
                  </Button>
                </div>
              </div>
            ) : (room.matchedFoodItemIds || []).length > 0 ? (
              <div className="space-y-4">
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-[#FC8019]" />
                      Matched Dishes ({room.matchType})
                    </CardTitle>
                    <CardDescription>Select quantities and confirm your individual items</CardDescription>
                  </div>
                </CardHeader>

                <div className="space-y-2.5">
                  {room.matchedFoodItemIds.map((dish) => {
                    const q = quantities[dish._id] || 0;
                    return (
                      <div
                        key={dish._id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">{dish.name}</p>
                          <p className="text-xs text-slate-500">{formatINR(dish.price)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setQuantities((prev) => ({
                                ...prev,
                                [dish._id]: Math.max(0, (prev[dish._id] || 0) - 1),
                              }))
                            }
                          >
                            -
                          </Button>
                          <span className="w-6 text-center text-sm font-bold">{q}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setQuantities((prev) => ({
                                ...prev,
                                [dish._id]: (prev[dish._id] || 0) + 1,
                              }))
                            }
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {room.status !== 'CONVERTED' && (
                  <div className="flex flex-wrap gap-3">
                    <Button variant="secondary" leftIcon={Check} onClick={handleConfirmItems}>
                      1. Confirm My Items
                    </Button>
                    {isHost && (
                      <Button variant="primary" onClick={handleCheckout}>
                        2. Host Checkout Group Order
                      </Button>
                    )}
                  </div>
                )}

                {splitSummary && (
                  <div className="rounded-2xl bg-slate-50 p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider text-slate-500">
                      Fair Split Summary (Total: {formatINR(splitSummary.totalAmount)})
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {splitSummary.perParticipant.map((p) => (
                        <div key={p.userId} className="flex justify-between text-slate-700">
                          <span>{p.name}</span>
                          <span className="font-bold">{formatINR(p.totalShare)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Waiting in lobby. Once at least 2 participants are ready, the host can start
                swiping.
              </p>
            )}
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
