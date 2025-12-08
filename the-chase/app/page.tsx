'use client';

import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  Modal,
  Paper,
  Skeleton,
  TextField,
  Typography,
} from '@mui/material';
import { FormEvent, KeyboardEvent, useEffect, useState } from 'react';
import {
  useCreateGameMutation,
  useCreatePlayerMutation,
  useGetGameQuery,
  useUpdateGameMutation,
  api,
  useDeletePlayerMutation,
} from '@/redux/api';
import { PlayerCard } from '@/components/PlayerCard';
import { useRouter } from 'next/navigation';
import { showNotification } from '@/redux/notification';
import { useAppDispatch } from '@/redux/hooks';
import { socket } from '@/websocket/client/socket';
import { Game } from '@/game/game';

export default function Home() {
  const [joinGameModalOpen, setJoinGameModalOpen] = useState(false);
  const [createGameModalOpen, setCreateGameModalOpen] = useState(false);
  const [gameIdInput, setGameIdInput] = useState('');
  const [gameId, setGameId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [newGamePlayerName, setNewGamePlayerName] = useState('');
  const [gameName, setGameName] = useState('');
  const [savedGameId, setSavedGameId] = useState<string | null>(null);
  const [savedPlayerId, setSavedPlayerId] = useState<string | null>(null);

  // Redux hooks
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleStorageUpdate = () => {
      const joinedGameId = localStorage.getItem('gameId');
      const joinedPlayerId = localStorage.getItem('playerId');

      if (joinedGameId && joinedPlayerId) {
        console.log(
          `Found existing game and player ID in local storage: ${joinedGameId}, ${joinedPlayerId}`,
        );
      }

      setSavedGameId(joinedGameId);
      setSavedPlayerId(joinedPlayerId);
    };

    window.addEventListener('storage', handleStorageUpdate);

    handleStorageUpdate();

    return () => window.removeEventListener('storage', handleStorageUpdate);
  }, []);

  // socket.io event definitions
  useEffect(() => {
    socket.on('gameUpdated', (gameData: Game) => {
      console.log('Game updated');
      // Update game data in RTK
      dispatch(
        api.util.updateQueryData('getGame', gameData.id, (draftGame) => {
          Object.assign(draftGame, gameData);
        }),
      );
    });

    socket.on('playerLeft', (gameData: Game) => {
      // Update game data in RTK
      dispatch(
        api.util.updateQueryData('getGame', gameData.id, (draftGame) => {
          Object.assign(draftGame, gameData);
        }),
      );
    });
  }, [dispatch]);

  // Hooks
  const router = useRouter();

  // RTK hooks
  const {
    data: gameData,
    error: gameDataError,
    isLoading: gameLoading,
    isFetching: gameFetching,
  } = useGetGameQuery(gameId!, { skip: !gameId });

  const [createGame, { isLoading: newGameLoading }] = useCreateGameMutation();

  const [updateGame, { isLoading: updateGameLoading }] = useUpdateGameMutation();

  const [createPlayer, { isLoading: createPlayerLoading }] = useCreatePlayerMutation();

  const [deletePlayer, { isLoading: deletePlayerLoading }] = useDeletePlayerMutation();

  // Event handlers
  const handleJoinGameClose = (closeModal: boolean) => {
    if (closeModal) setJoinGameModalOpen(false);
    setGameIdInput('');
    setGameId(null);
  };

  const handleLeaveGame = () => {
    if (savedGameId && savedPlayerId) {
      deletePlayer({ gameId: savedGameId, playerId: parseInt(savedPlayerId, 10) })
        .unwrap()
        .then(() => {
          socket.emit('leaveGame', { gameId: savedGameId, playerId: savedPlayerId });

          // Clear the game and player IDs from local storage
          localStorage.removeItem('gameId');
          localStorage.removeItem('playerId');

          setSavedGameId(null);
          setSavedPlayerId(null);
        })
        .catch(() => {
          console.error('Failed to leave game');
        });
    }
  };

  const handleJoinGame = () => {
    if (!gameData) return;

    const newPlayer = {
      id: 0,
      name: playerName,
    };

    createPlayer({ id: gameData.id, player: newPlayer })
      .unwrap()
      .then((response) => {
        socket.emit('joinGame', { gameId: gameData.id, playerId: response });

        // Save the ID of the newly created player in local storage
        localStorage.setItem('gameId', gameData.id);
        localStorage.setItem('playerId', response);
        dispatch(
          showNotification({
            message: "You're in! Please wait here until the game starts.",
            severity: 'success',
          }),
        );
        router.push(`/lobby/${gameData.id}`);
      })
      .catch((error) => {
        console.log(`Encountered an error: ${error.message}`);
      });
  };

  const handleCreateGame = () => {
    console.log(`Creating new game with name ${gameName}`);

    createGame({
      id: '',
      name: gameName,
      players: [
        {
          id: 0,
          name: newGamePlayerName,
        },
      ],
    })
      .then((response) => {
        const newGameId = response.data;
        console.log(response);
        console.log(`New game created with ID ${newGameId}`);
        router.push(`/lobby/${newGameId}`);
      })
      .catch((err) => {
        console.error(`Failed to create new game: ${err.message}`);
      });
  };

  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    outline: 'none',
    '&:focus': { outline: 'none' },
  };

  return (
    <>
      <Modal open={joinGameModalOpen} onClose={() => handleJoinGameClose(true)}>
        <Box sx={modalStyle}>
          <Paper sx={{ px: 4, py: 6, borderRadius: 4 }}>
            <Stack spacing={2}>
              {(gameId && gameData && !gameDataError && gameData.players.length !== 4 && (
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Typography
                      variant={'h6'}
                      sx={{ fontWeight: 'bold' }}
                    >{`${gameData.id} - ${gameData.name}`}</Typography>
                  </Box>
                  <Grid container spacing={2}>
                    {Array.from({ length: 4 }, (_, i) => i).map((index) => {
                      const player = gameData.players[index];
                      return (
                        <Grid key={index} size={6}>
                          {player ? (
                            <PlayerCard player={player} />
                          ) : (
                            <Skeleton key={index} variant={'rectangular'} height={80} />
                          )}
                        </Grid>
                      );
                    })}
                  </Grid>
                  <TextField
                    label={'Name'}
                    required
                    value={playerName}
                    onChange={(event) => setPlayerName(event.target.value)}
                  ></TextField>
                  <Button
                    color={'secondary'}
                    variant={'contained'}
                    onClick={() => handleJoinGameClose(false)}
                  >
                    Back to search
                  </Button>
                  <Button
                    disabled={!playerName}
                    color={'primary'}
                    variant={'contained'}
                    onClick={() => handleJoinGame()}
                  >
                    Join
                  </Button>
                </Stack>
              )) || (
                <>
                  <Typography variant={'h6'} sx={{ fontWeight: 'bold' }}>
                    Search for a game by a 4 letter code, e.g. (ABCD)
                  </Typography>
                  <TextField
                    label={'Code'}
                    required
                    type={'text'}
                    value={gameIdInput}
                    slotProps={{
                      htmlInput: {
                        maxLength: 4,
                        onInput: (e: FormEvent<HTMLInputElement>) => {
                          e.currentTarget.value = e.currentTarget.value.toUpperCase();
                        },
                      },
                    }}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key === 'Enter') {
                        setGameId(gameIdInput);
                      }
                    }}
                    onChange={(e) => setGameIdInput(e.target.value)}
                  />

                  {gameDataError && (
                    <Alert severity={'error'}>
                      <Typography>Unable to find game. Please try again</Typography>
                    </Alert>
                  )}
                  {gameData && gameData.players.length === 4 && gameId && !gameDataError && (
                    <Alert severity={'error'}>
                      <Typography>This game is full.</Typography>
                    </Alert>
                  )}
                  <Button
                    variant={'contained'}
                    disabled={gameLoading || gameFetching || !gameIdInput}
                    onClick={() => {
                      setGameId(gameIdInput);
                    }}
                  >
                    {gameLoading || gameFetching ? <CircularProgress /> : 'Find'}
                  </Button>
                </>
              )}
            </Stack>
          </Paper>
        </Box>
      </Modal>
      <Modal open={createGameModalOpen} onClose={() => setCreateGameModalOpen(false)}>
        <Box sx={modalStyle}>
          <Paper sx={{ px: 4, py: 6, borderRadius: 4 }}>
            <Stack spacing={2}>
              <TextField
                required
                label={'Game name'}
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key === 'Enter') {
                    handleCreateGame();
                  }
                }}
              />
              <TextField
                required
                label={'Player name'}
                value={newGamePlayerName}
                onChange={(e) => setNewGamePlayerName(e.target.value)}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key === 'Enter') {
                    handleCreateGame();
                  }
                }}
              />
              <Button
                variant={'contained'}
                disabled={newGameLoading || !newGamePlayerName || !gameName}
                onClick={handleCreateGame}
              >
                {newGameLoading ? <CircularProgress /> : 'Create'}
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Modal>
      <Container maxWidth={'md'} style={{ height: '100vh' }}>
        <Box
          style={{
            display: 'flex',
            justifyContent: 'center',
            height: '100%',
            alignItems: 'center',
          }}
        >
          <Stack spacing={2}>
            {savedGameId && savedPlayerId && (
              <Paper sx={{ px: 4, py: 6, borderRadius: 4, mb: 4 }}>
                <Stack spacing={2} sx={{ alignItems: 'center' }}>
                  <Typography variant={'h6'} sx={{ fontWeight: 'bold' }}>
                    You are current in game {savedGameId}. Re-join the game lobby to get started or
                    leave to join a different one.
                  </Typography>
                  <Stack direction={'row'} spacing={2}>
                    <Button
                      variant={'contained'}
                      onClick={() => router.push(`/lobby/${savedGameId}`)}
                    >
                      Re-join
                    </Button>
                    <Button
                      variant={'contained'}
                      color={'error'}
                      disabled={deletePlayerLoading}
                      endIcon={deletePlayerLoading ? <CircularProgress /> : null}
                      onClick={() => handleLeaveGame()}
                    >
                      Leave
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            )}
            <Stack spacing={2} direction={'row'} sx={{ justifyContent: 'center' }}>
              <Button
                disabled={!!savedGameId && !!savedPlayerId}
                variant={'contained'}
                onClick={() => setJoinGameModalOpen(true)}
              >
                Join game
              </Button>
              <Button
                disabled={!!savedGameId && !!savedPlayerId}
                variant={'contained'}
                onClick={() => setCreateGameModalOpen(true)}
              >
                Create game
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Container>
    </>
  );
}
